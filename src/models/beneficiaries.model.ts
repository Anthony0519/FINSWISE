import mongoose, { Schema, Document } from 'mongoose';

// TypeScript interface
export interface IBeneficiary extends Document {
  user?: mongoose.Types.ObjectId;
  account_number: string;
  account_name: string;
  bank_code: string;
  bank_name: string;
  reciepient_code?: string; // Optional field for recipient code
}

// Mongoose schema
const beneficiarySchema = new Schema<IBeneficiary>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    account_number: {
      type: String,
      required: true,
      trim: true,
    },
    account_name: {
      type: String,
      required: true,
      trim: true,
    },
    bank_code: {
      type: String,
      required: true,
      trim: true,
    },
    bank_name: {
      type: String,
      required: true,
      trim: true,
    },
    reciepient_code: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Model
const Beneficiary = mongoose.model<IBeneficiary>('Beneficiary', beneficiarySchema);
export default Beneficiary;
