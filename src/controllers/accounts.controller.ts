import { NextFunction, Request, Response } from 'express';
import User, { IUser } from '../models/user.model';
import { AppError } from '../middleware/error.middleware';
import { AuthRequest } from '../types/request.types';
import { ITransaction, IResponse, IChargeAuthorization } from '../types/payment.types';
import {
  chargeAuthorization,
  initializeTransaction,
  listBanks,
  verifyTransaction,
  createTransferRecipient,
  initiateTransfer,
  resolveAccount,
} from '../services/payment.service';
import Account, {IAccount} from '../models/account.model';
import AutoDeduct, { IAutoDeduction } from '../models/autoDeduction.model';
import Notification from '../models/notification.model';
import { calculateNextOccurrence, formatDate } from '../utils/date.utils';
import { Types } from 'mongoose';
import cron from 'node-cron'
import logger from '../config/logger';
import config from '../config/config';
import crypto from 'crypto';
import { generateRandomString } from '../utils/format.utils';
import Transaction, { TransactionStatus } from '../models/transaction.model';
import Beneficiary from '../models/beneficiaries.model';

// create a virtual account for the user
export const createAccountForUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {

    const user = await User.findById(req.user?.id).populate('account', '-user');
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    if (user.account) {
      return next(new AppError('User already has an account', 400));
    }
    // create account for user
    const account = await Account.create({
      user: user._id,
      accountName: user.name,
      bankName: 'finWise bank',
      accountNumber: Math.floor(1000000000 + Math.random() * 9000000000).toString(),
    })
    if (!account) {
      return next(new AppError('error creating account... Try again later', 400));
    }

    user.account = account._id;
    await user.save()

    // create motification for account creation
    const notification = await Notification.create({
      title: 'Account Creation',
      message: `Your account with ${account.bankName} has been created successfully.`,
      type: 'system',
      userId: user._id,
      isRead: false,
      scheduledFor: new Date(),
    })
    if (!notification) {
      return next(new AppError('Failed to create notification', 500));
    }
    
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        account: {
          _id: account._id,
          accountName: account.accountName,
          bankName: account.bankName,
          accountNumber: account.accountNumber,
          Balance: account.Balance
        }
      }
    });
    
  } catch (error) {
    next(error)
  }
}
// create auto deduction for the user
// This function allows users to create auto deduction for their account by initializing a transaction with Paystack for card authorization.
export const createAutoDeductionPlan = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { start_date, preferred_time } = req.body;

    if (!start_date || !preferred_time) {
      return next(new AppError('All fields are required', 400));
    }

    // find user
    const user = await User.findById(req.user?.id);
    if (!user) {
        return next(new AppError('User not found', 404));
    }  

    // create instance of paystack initializer
    const data = {
        email: user.email,
        amount: 50 * 100, // Paystack requires amount in kobo, so we multiply by 100
        currency: 'NGN',
        channel: ['card'],
        metadata: {
            user: user._id,
            start_date: new Date(start_date),
            preferred_time: preferred_time,
        },
    } as ITransaction;

    // initialize transaction
    const transactionResponse: IResponse = await initializeTransaction(data);
    if (transactionResponse.status === 'error') {
      return next(new AppError(`${transactionResponse.message}:: error: ${transactionResponse.error}`, 400));
    }

    // create pending transaction for this
    await Transaction.create({
      user: user._id,
      amount: 50,
      type: 'expense',
      category: 'auto-deduction',
      status: 'pending',
      reciever: 'Paystack',
      reciever_account: 'Paystack',
      reciever_bank: 'Paystack',
      date: new Date(),
      reference_code: transactionResponse.data.data.reference,
      notes: 'Auto Deduction Plan Initialization',
      tags: ['auto-deduction'],
    })

    res.status(201).json({
      success: true,
      message: 'Initialization process started',
      data: transactionResponse.data.data,
    });
  } catch (error) {
    console.log('errorr occoured: ', error)
    next(error);
  }
};

// verify auto deduction transaction
export const paystackCallBack = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { reference } = req.body;

    if (!reference) {
      return next(new AppError('Reference is required', 400));
    }

    // verify transaction
    const verificationResponse: IResponse = await verifyTransaction(reference);
    if (verificationResponse.status === 'error') {
      return next(new AppError(`${verificationResponse.message}:: error: ${verificationResponse.error}`, 400));
    }

    const authorization = verificationResponse.data.data.authorization;
    
    const autoDeduction: IAutoDeduction = await AutoDeduct.create({
      user: verificationResponse.data.data.metadata.user,
      authorization,
      email_used: verificationResponse.data.data.customer.email,
      start_date: new Date(verificationResponse.data.data.metadata.start_date),
      frequency: 'monthly',
      preferred_time: verificationResponse.data.data.metadata.preferred_time,
      last_charge_date: null,
      next_charge_date: new Date(verificationResponse.data.data.metadata.start_date),
      is_active: true,
    });
    if (!autoDeduction) {
      return next(new AppError('Failed to create auto deduction plan', 500));
    };

    // update the transaction status
    await Transaction.updateOne(
      {
        reference_code: reference,
        type: 'expense',
        status: 'pending'
      },
      {
        $set: {
          status: 'completed',
          completed_at: new Date(),
        }
      }
    )

    // create notification for auto deduction plan creation
    await Notification.create({
      userId: verificationResponse.data.data.metadata.user,
      title: 'Auto Deduction Plan Created',
      message: `Your auto deduction plan has been created successfully and Enabled. You will be charged on ${verificationResponse.data.data.metadata.preferred_time} of every month.`,
      type: 'system',
      isRead: false,
      scheduledFor: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Auto deduction plan created successfully',
      data: autoDeduction,
    });
  } catch (error) {
    next(error);
  }
};
 
// disable/enable auto deduction plan
export const disableAutoDeduction = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {

  const { id } = req.params;
  if (!Types.ObjectId.isValid(id)) {
      return next(new AppError('Invalid ID', 400));
  };

  // get the deduction belonging to that user
  const autoDeduction = await AutoDeduct.findOne({
      _id: id,
      user: req.user?.id,
  });
  if (!autoDeduction) {
      return next(new AppError('Auto deduction plan not found', 404));
  }

  // toggle the auto deduction plan
  autoDeduction.is_active = !autoDeduction.is_active;
  const updatedAutoDeduction = await autoDeduction.save();
  if (!updatedAutoDeduction) {
      return next(new AppError('Failed to update auto deduction plan', 500));
  }
  // create notification for auto deduction plan update
  const notification = await Notification.create({
    userId: req.user?.id,
    title: updatedAutoDeduction.is_active ? 'Auto Deduction Plan Enabled' : 'Auto Deduction Plan Disabled',
    message: `Your auto deduction plan has been ${updatedAutoDeduction.is_active ? 'enabled' : 'disabled'} successfully.`,
    type: 'system',
    isRead: false,
    scheduledFor: new Date(),
  });
  if (!notification) {
      return next(new AppError('Failed to create notification', 500));
  }

  // return success response
  res.status(200).json({
    success: true,
    message: `Auto deduction plan has been ${updatedAutoDeduction.is_active ? 'enabled' : 'disabled'} successfully`,
    data: updatedAutoDeduction,
  }); 
    
  } catch (error) {
    next(error);  
  }
}

// create cron-job that runs and check all the deduction next date for auto deduction
cron.schedule('*/15 * * * *', async () => {
  const now = new Date();

  const authorizations = await AutoDeduct.find({
    is_active: true,
    next_charge_date: { $lte: now }
  });

  for (const auth of authorizations) {
    const { preferred_time } = auth;

    const split_time = preferred_time.split(':')

    const isSameHour = now.getHours() === Number(split_time[0]);
    const isWithinMinutes = Math.abs(now.getMinutes() - Number(split_time[1])) <= 15;

    const authData = {
      email: auth.email_used,
      authorization_code: auth.authorization.authorization_code,
      amount: auth.deduction_amount * 100, // Paystack requires amount in kobo, so we multiply by 100
    } as IChargeAuthorization

    if (isSameHour && isWithinMinutes) {
      try {
        // Perform the charge
        const chargeUser = await chargeAuthorization(authData);
        if (chargeUser.status === 'error') {
          // log the error
          logger.error(`Auto Deduction Failed for User: ${auth.user} - ${chargeUser.error}`);
          // notify the user for the failed error and why it failed;
          await Notification.create({
            userId: auth.user,
            title: 'Auto Deduction Failed',
            message: `Your auto deduction of ${auth.deduction_amount} failed. Reason: ${chargeUser.error}`,
            type: 'system',
            isRead: false,
            scheduledFor: new Date(),
          })
        }

        const lastDate = new Date(auth.next_charge_date);
        const nextDate = calculateNextOccurrence(lastDate, auth.frequency);
        // Update DB with new dates
        auth.last_charge_date = lastDate;
        auth.next_charge_date = nextDate;
        await auth.save();

        // create notification for successful auto deduction
        await Notification.create({
          userId: auth.user,
          title: 'Auto Deduction Successful',
          message: `Your auto deduction of ${auth.deduction_amount} has been successfully charged.`,
          type: 'system',
          isRead: false,
          scheduledFor: new Date(),
        });

      } catch (err: any) {
        logger.error(`Error charging user ${auth.user}: ${err.message}`);
        // Optionally add retry logic or notify user
        await Notification.create({
          userId: auth.user,
          title: 'Auto Deduction Error',
          message: `An error occurred from our server while processing your auto deduction. Please try again later.`,
          type: 'system',
          isRead: false,
          scheduledFor: new Date(),
        });
      }
    }
  }
});

// get all list of banks for the user
export const getBanks = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const banksResponse: IResponse = await listBanks();
    if (banksResponse.status === 'error') {
      return next(new AppError(`${banksResponse.message}:: error: ${banksResponse.error}`, 400));
    }

    res.status(200).json({
      success: true,
      message: 'Banks fetched successfully',
      data: banksResponse.data,
    });
  } catch (error) {
    next(error);
  }
};

// resolve bank details
export const resolveAccountDetails = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { account_number, bank_code } = req.body;

    if (!account_number || !bank_code) {
      return next(new AppError('All fields are required', 400));
    }

    // Call the utility function to resolve account
    const response: IResponse = await resolveAccount(account_number, bank_code);
    if (response.status === 'error') {
      return next(new AppError(`${response.message}:: error: ${response.error}`, 400));
    }

    res.status(200).json({
      success: true,
      message: 'Account resolved successfully',
      data: response.data.data,
    });
  } catch (error) {
    next(error);
  }
}

// create transfer recipient for the user
export const createRecipient = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, account_number, bank_code } = req.body;

    if (!name || !account_number || !bank_code) {
      return next(new AppError('All fields are required', 400));
    }

    // Call the utility function to create transfer recipient
    const response: IResponse = await createTransferRecipient(name,account_number,bank_code,);
    if (response.status === 'error') {
      return next(new AppError(`${response.message}:: error: ${response.error}`, 400));
    }

    // save reciepient details as beneficiary
    await Beneficiary.create({
      user: req.user?.id,
      account_number: response.data.details.account_number,
      account_name: response.data.details.account_name,
      bank_code: response.data.details.bank_code,
      bank_name: response.data.details.bank_name,
      recipient_code: response.data.recipient_code,
    })

    res.status(201).json({
      success: true,
      message: 'Transfer recipient created successfully',
      data: response.data,
    });
  } catch (error) {
    next(error);
  }
};

// initialize transaction for the user
export const initializeUserTransfer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { amount, recipient, reason } = req.body;
    const userId = req.user?.id

    if (!amount || !recipient || !reason) {
      return next(new AppError('All fields are required', 400));
    }

    // get the user to check it the amount is greater than the balance
    const user = await User.findById(userId).populate('account', '-user');
    if (!user || !user.account) {
      return next(new AppError('User or account not found', 404));
    };
    const account = user.account as IAccount;
    if (amount > account.Balance) {
      return next(new AppError('Insufficient balance', 400));
    }
    // get the reciepient details
    const savedRecipient = await Beneficiary.findOne({
      recipient_code: recipient,
      user: userId,
    })
    if (!savedRecipient) {
      return next(new AppError('Recipient not found', 404));
    }

    // get split the users fullname
    // get the first 2 letter of the first name and the last 2 letter of the last name to form a unique reference
    const splitName = user.name.split(' ')
    const abbName = `${splitName[0].slice(0, 2)}_${splitName[splitName.length - 1].slice(-2)}`.toUpperCase();
    // create a unique reference code
    const reference = `${abbName}-${generateRandomString(8)}`;

    const response: IResponse = await initiateTransfer(amount,reference,recipient,reason,);
    if (response.status === 'error') {
      return next(new AppError(`${response.message}:: error: ${response.error}`, 400));
    }

    // create pending transaction for the transfer
    await Transaction.create({
      user: userId,
      amount,
      type: 'expense',
      category: 'transfer',
      status: 'pending',
      reciever: savedRecipient.account_name,
      reciever_account: savedRecipient.account_number,
      reciever_bank: savedRecipient.bank_name,
      date: new Date(),
      reference_code: response.data.reference,
      notes: reason,
      tags: ['transfer'],
    })

    res.status(201).json({
      success: true,
      message: 'Transaction initialized successfully',
      data: response.data,
    });
  } catch (error) {
    next(error);
  }
};

// Webhook: handle successful transfers
export const handleTransferSuccess = async (data: any) => {
  // get the transactionDetails
  const transaction = await Transaction.findOne({
    reference_code: data.reference,
    type: 'transfer',
    status: 'pending',
  });
  if (!transaction) {
    logger.error(`Transaction not found for reference: ${data.reference}`);
    return;
  }
  // subtract the amount from the user,s account balance
  await Account.updateOne(
    { user: transaction.user },
    {
      $inc: { Balance: -data.amount }
    }
  )
  // update the transaction status to completed
  transaction.status = TransactionStatus.COMPLETED;
  transaction.completed_at = new Date(data.transferred_at || Date.now());
  await transaction.save();

  // notify the user about the successful transfer
  await Notification.create({
    userId: transaction.user,
    title: 'Transfer Successful',
    message: `Your transfer of ${data.amount} to ${transaction.receiver} was successful.`,
    type: 'transfer',
    isRead: false,
    scheduledFor: new Date(),
  })
};

// Webhook: handle failed transfers
export const handleTransferFailure = async (data: any) => {
    // get the transactionDetails
  const transaction = await Transaction.findOne({
    reference_code: data.reference,
    type: 'transfer',
    status: 'pending',
  });
  if (!transaction) {
    logger.error(`Transaction not found for reference: ${data.reference}`);
    return;
  }
  // update the transaction status to completed
  transaction.status = TransactionStatus.FAILED;
  transaction.completed_at = new Date(data.transferred_at || Date.now());
  await transaction.save();

  // notify the user about the failed transfer
  await Notification.create({
    userId: transaction.user,
    title: 'Transfer Failed',
    message: `Your transfer of ${data.amount} to ${transaction.receiver} failed. Reason: ${data.gateway_response}`,
    type: 'transfer',
    isRead: false,
    scheduledFor: new Date(),
  });
};

// paystack webhook action
export const handlePaystackWebhook = async (req: Request, res: Response) => {
  try {

    if (!req.rawBody) {
      return res.status(400).json({ error: 'Missing webhook body' });
    }

    const signature = req.get('x-paystack-signature');

    const hash = crypto
      .createHmac('sha512', config.payments.paystack.secretKey)
      .update(req.rawBody)
      .digest('hex');

    if (hash !== signature) {
      logger.error('Invalid Paystack signature');
    }

    const event = req.body.event;
    const data = req.body.data;

    if (event === 'transfer.success') {
      await handleTransferSuccess(data);
    } else if (event === 'transfer.failed' || event === 'transfer.reversed') {
      await handleTransferFailure(data);
    }

    res.status(200).json({ received: true });
  } catch (err: any) {
    logger.error('Webhook processing failed:', err.message);;
  }
};
