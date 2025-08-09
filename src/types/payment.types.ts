import mongoose from "mongoose";

export interface ITransaction {
    email: string;
    amount: number;
    currency: string;
    channel: [string]
    metadata?: {
        user?: mongoose.Types.ObjectId;
        start_date?: Date;
        preferred_time?: string;
    }
}

export interface IResponse {
    status: string | boolean;
    message: string;
    data?: any;
    error?: string;
}

export interface IPaystackAuthorization {
  authorization_code: string;
  bin: string;
  last4: string;
  exp_month: string;
  exp_year: string;
  channel: string;
  card_type: string;
  bank: string;
  country_code: string;
  brand: string;
  reusable: boolean;
  signature: string;
  account_name: string | null;
}

export interface IChargeAuthorization {
    email: string;
    authorization_code: string;
    amount: number;
}
