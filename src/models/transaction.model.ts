import { formatDate } from '../utils/date.utils';
import mongoose from 'mongoose';

// Transaction type enum
export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
  TRANSFER = 'transfer',
}

// Transaction status enum
export enum TransactionStatus {
  COMPLETED = 'completed',
  PENDING = 'pending',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

// Transaction interface
export interface ITransaction {
  user: mongoose.Types.ObjectId;
  amount: number;
  type: TransactionType;
  // category: mongoose.Types.ObjectId;
  date: Date;
  description: string;
  status: TransactionStatus;
  paymentMethod?: string;
  from?: string; // For transfers
  receiver?: string; // For transfers
  reciever_account?: string; // For transfers
  reciever_bank?: string; // For transfers
  reference_code?: string;
  notes?: string;
  tags?: string[];
  completed_at?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Transaction schema
const transactionSchema = new mongoose.Schema<ITransaction>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Transaction must belong to a user'],
    },
    amount: {
      type: Number,
      required: [true, 'Transaction must have an amount'],
      min: [0, 'Amount cannot be negative'],
    },
    type: {
      type: String,
      enum: Object.values(TransactionType),
      required: [true, 'Transaction must have a type'],
    },
    // category: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: 'Category',
    //   required: [true, 'Transaction must have a category'],
    // },
    date: {
      type: Date,
      required: [true, 'Transaction must have a date'],
      default: Date.now,
    },
    description: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(TransactionStatus),
    },
    paymentMethod: {
      type: String,
      trim: true,
    },
    reference_code: {
      type: String,
      unique: true,
    },
    from: {
      type: String,
      trim: true,
    },
    receiver: {
      type: String,
      trim: true,
    },
    reciever_account: {
      type: String,
      trim: true,
    },
    reciever_bank: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    tags: [String],
    completed_at: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for faster queries
transactionSchema.index({ user: 1, date: -1 });
transactionSchema.index({ user: 1, category: 1 });
transactionSchema.index({ user: 1, type: 1 });

// Automatically populate the category
// transactionSchema.pre(/^find/, function (next) {
//   this.populate({
//     path: 'category',
//     select: 'name icon color',
//   });
//   next();
// });

// Static method to get monthly statistics for a user
transactionSchema.statics.getMonthlyStats = async function (
  userId: mongoose.Types.ObjectId,
  year: number
) {
  return this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        date: {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`),
        },
      },
    },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { '_id.month': 1 },
    },
  ]);
};

// Static method to get category statistics for a user
transactionSchema.statics.getCategoryStats = async function (
  userId: mongoose.Types.ObjectId,
  type: TransactionType,
  startDate: Date,
  endDate: Date
) {
  return this.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
        type,
        date: {
          $gte: startDate,
          $lte: endDate,
        },
      },
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: 'categories',
        localField: '_id',
        foreignField: '_id',
        as: 'category',
      },
    },
    {
      $unwind: '$category',
    },
    {
      $project: {
        category: '$category.name',
        color: '$category.color',
        icon: '$category.icon',
        total: 1,
        count: 1,
      },
    },
    {
      $sort: { total: -1 },
    },
  ]);
};

// format the completed date 
transactionSchema.virtual('formattedDate').get(function () {
  return this.date ? formatDate(new Date(this.date), 'DD-MM-YYYY HH:mm') : null;
});
transactionSchema.virtual('formattedCompletedAt').get(function () {
  return this.completed_at ? formatDate(new Date(this.completed_at), 'DD-MM-YYYY HH:mm') : null;
});

transactionSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.completed_at = ret.formattedCompletedAt;
    ret.date = ret.formattedDate;

    // delete the formatted field from returning
    delete ret.formattedCompletedAt;
    delete ret.formattedDate;

    return ret
  }
});
transactionSchema.set('toObject', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.completed_at = ret.formattedCompletedAt;
    ret.date = ret.formatteddate;

    // delete the formatted field from returning
    delete ret.formattedCompletedAt;
    delete ret.formatteddate;

    return ret
  }
});

const Transaction = mongoose.model<ITransaction>('Transaction', transactionSchema);
export default Transaction;