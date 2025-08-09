// PAYSTACK API INTEGRATIONS
// THIS FILE CONTAINS ALL THE PAYSTACK API INTEGRATIONS & ACTIONS

import { IChargeAuthorization, IResponse, ITransaction } from '../types/payment.types';
import config from '../config/config';
import axios from 'axios';

const PAYSTACK_BASE_URL = config.payments.paystack.baseUrl;
const PAYSTACK_SECRET_KEY = config.payments.paystack.secretKey;
const PAYSTACK_HEADERS = {
  Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
  'Content-Type': 'application/json',
};

export const initializeTransaction = async (data: ITransaction): Promise<IResponse> => {
    try {
        const response = await axios.post(
        `${PAYSTACK_BASE_URL}/transaction/initialize`,
        data,
        { headers: PAYSTACK_HEADERS }
        );
    
        return {
        status: 'success',
        message: 'Transaction initialized successfully',
        data: response.data,
        } as IResponse;
    } catch (error:any) {
        console.error('Error initializing transaction:', error);
        return {
        status: 'error',
        message: 'Failed to initialize transaction',
        error: error.message,
        } as IResponse;
    }
}

export const verifyTransaction = async (reference: string): Promise<IResponse> => {
    try {
        const response = await axios.get(
            `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
            { headers: PAYSTACK_HEADERS }
        );

        return {
            status: 'success',
            message: 'Transaction verified successfully',
            data: response.data,
        } as IResponse;
    } catch (error:any) {
        console.error('Error verifying transaction:', error);
        return {
            status: 'error',
            message: 'Failed to verify transaction',
            error: error.message,
        } as IResponse;
    }
}

export const chargeAuthorization = async (data: IChargeAuthorization): Promise<IResponse> => {
    try {
        const response = await axios.post<IResponse>(
            `${PAYSTACK_BASE_URL}/transaction/charge_authorization`,
            data,
            { headers: PAYSTACK_HEADERS }
        );
        // check if paystack failed
        if (response.data.status === false) {
            return {
                status: 'error',
                message: 'Failed to charge authorization',
                error: response.data.message,
            } as IResponse;
        }

        return {
            status: 'success',
            message: 'Authorization charged successfully',
            data: response.data,
        } as IResponse;
    } catch (error:any) {
        console.error('Error charging authorization:', error);
        return {
            status: 'error',
            message: 'Failed to charge authorization',
            error: error.message,
        } as IResponse;
    }
}

export const listBanks = async (): Promise<IResponse> => {
  try {
    const response = await axios.get<IResponse>(`${PAYSTACK_BASE_URL}/bank`, {
      headers: PAYSTACK_HEADERS,
    });
    return {
      status: 'success',
      message: 'Bank list fetched',
      data: response.data.data,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: 'Failed to list banks',
      error: error.message,
    };
  }
};

export const resolveAccount = async (
  account_number: string,
  bank_code: string
): Promise<IResponse> => {
  try {
    const response = await axios.get<IResponse>(
      `${PAYSTACK_BASE_URL}/bank/resolve?account_number=${account_number}&bank_code=${bank_code}`,
      { headers: PAYSTACK_HEADERS }
    );

    return {
      status: 'success',
      message: 'Account resolved',
      data: response.data.data,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: 'Failed to resolve account',
      error: error.message,
    };
  }
};

export const createTransferRecipient = async (
  name: string,
  account_number: string,
  bank_code: string
): Promise<IResponse> => {
  try {
    const response = await axios.post<IResponse>(
      `${PAYSTACK_BASE_URL}/transferrecipient`,
      {
        type: 'nuban',
        name,
        account_number,
        bank_code,
        currency: 'NGN',
      },
      { headers: PAYSTACK_HEADERS }
    );

    return {
      status: 'success',
      message: 'Recipient created',
      data: response.data.data,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: 'Failed to create recipient',
      error: error.message,
    };
  }
};

export const initiateTransfer = async (
  amount: number,
  reference: string,
  recipient_code: string,
  reason?: string,
): Promise<IResponse> => {
  try {
    const response = await axios.post<IResponse>(
      `${PAYSTACK_BASE_URL}/transfer`,
      {
        source: 'balance',
        amount: amount * 100,
        reference,
        recipient: recipient_code,
        reason,
      },
      { headers: PAYSTACK_HEADERS }
    );

    return {
      status: 'success',
      message: 'Transfer initiated',
      data: response.data.data,
    };
  } catch (error: any) {
    return {
      status: 'error',
      message: 'Failed to initiate transfer',
      error: error.message,
    };
  }
};
