import mongoose from 'mongoose';
import { IPaystackAuthorization } from '../types/payment.types';

// AutoDeduct interface
export interface IAutoDeduction {
  user: mongoose.Types.ObjectId;
  authorization: IPaystackAuthorization;
  email_used: string;
  deduction_amount: number;
  start_date: Date;
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'yearly';
  preferred_time: string; // Use a string to represent time, e.g., "14:30" for 2:30 PM
  last_charge_date: Date | null;
  next_charge_date: Date;
  auto_deduction: boolean;
  is_active: boolean;
}

// AutoDeduct schema
const AutoDeductSchema = new mongoose.Schema<IAutoDeduction>(
    {
        user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        },
        authorization: {
        type: Object,
        required: true,
        },
        email_used: {
        type: String,
        required: true,
        trim: true,
        },
        deduction_amount: {
        type: Number,
        required: true,
        },
        start_date: {
        type: Date,
        default: Date.now,
        },
        frequency: {
        type: String,
        enum: ['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly'],
        default: 'monthly',
        },
        preferred_time: {
        type: String,
        required: true,
        },
        last_charge_date: {
        type: Date,
        default: null, 
        },
        next_charge_date: {
        type: Date,
        required: true,
        },
        is_active: {
        type: Boolean,
        default: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Create and export the AutoDeduct model
const AutoDeduct = mongoose.model<IAutoDeduction>('AutoDeduct', AutoDeductSchema);
export default AutoDeduct;