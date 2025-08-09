import mongoose from 'mongoose';
import { formatCurrency } from '../utils/format.utils';

// Account interface
export interface IAccount {
  user?: mongoose.Types.ObjectId;
  accountNumber: string;
  bankName: string;
  accountName: string;
  Balance: number;
}

// Account schema
const AccountSchema = new mongoose.Schema<IAccount>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    accountNumber: {
      type: String,
      unique: true,
      trim: true,
    },
    bankName: {
      type: String,
      required: [true, 'Please provide your bank name'],
      trim: true,
    },
    accountName: {
      type: String,
      required: [true, 'Please provide your account name'],
      trim: true,
    },
    Balance: {
      type: Number,
      default: 0,
      min: [0, 'Balance cannot be negative'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual field to format Balance
AccountSchema.virtual('formattedBalance').get(function () {
  return formatCurrency(this.Balance);
});

AccountSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.Balance = ret.formattedBalance;

    // delete the formatted field from returning
    delete ret.formattedBalance;

    return ret
  }
});
AccountSchema.set('toObject', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.Balance = ret.formattedBalance;

    // delete the formatted field from returning
    delete ret.formattedBalance;

    return ret
  }
});

// Create and export the Account model
const Account = mongoose.model<IAccount>('Account', AccountSchema);
export default Account;