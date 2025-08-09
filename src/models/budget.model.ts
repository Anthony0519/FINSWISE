import { formatCurrency } from '../utils/format.utils';
import mongoose from 'mongoose';

// Budget period enum
export enum BudgetPeriod {
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  YEARLY = 'yearly',
  CUSTOM = 'custom',
}

export enum Category {
  UTILITIES      = 'Utilities',
  HOUSING        = 'Housing',
  ENTERTAINMENT  = 'Fun & Entertainment',
  FOOD           = 'Food',
  TRANSPORT      = 'Transport'
}

// Budget interface
export interface IBudget {
  user: mongoose.Types.ObjectId;
  amount: number;
  spent?: number;// This will be populated by the service
  period: BudgetPeriod;
  category: Category;
  startDate: Date;
  endDate?: Date;
  isRecurring: boolean;
  isActive: boolean;
  rollover: boolean;
  notifyThreshold: number; // Percentage (0-100)
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Budget schema
const budgetSchema = new mongoose.Schema<IBudget>(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Budget must belong to a user'],
    },
    amount: {
      type: Number,
      required: [true, 'Budget must have an amount'],
      min: [0, 'Budget amount cannot be negative'],
    },
    spent: {
      type: Number,
      default: 0,
      min: [0, 'Spent amount cannot be negative'],
    },
    period: {
      type: String,
      enum: Object.values(BudgetPeriod),
      default: BudgetPeriod.MONTHLY,
    },
    category: {
      type: String,
      enum: Object.values(Category),
      required: [true, 'Budget must have a category']
    },
    startDate: {
      type: Date,
      required: [true, 'Budget must have a start date'],
      default: Date.now,
    },
    endDate: {
      type: Date,
    },
    isRecurring: {
      type: Boolean,
      default: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    rollover: {
      type: Boolean,
      default: false,
    },
    notifyThreshold: {
      type: Number,
      default: 80, // 80% by default
      min: [0, 'Threshold cannot be less than 0%'],
      max: [100, 'Threshold cannot be more than 100%'],
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Create index for faster queries
budgetSchema.index({ user: 1, isActive: 1 });
budgetSchema.index({ user: 1, period: 1 });

// Virtual for calculating spent amount
budgetSchema.virtual('Amountspent').get(function () {
  // This will be populated by the service
  return formatCurrency(this.spent || 0);
});

// Virtual for calculating remaining amount
budgetSchema.virtual('remaining').get(function () {
  // This will be populated by the service
  return formatCurrency(this.amount - (this.spent || 0));
});

// Virtual for calculating progress percentage
budgetSchema.virtual('progress').get(function () {
  // This will be populated by the service
  return 0;
});

// Helper: auto-create flat virtuals for all Number fields with a `formatted` prefix
for (const [key, path] of Object.entries(budgetSchema.path)){
  if (path.instance === 'Number'){
    const formatName = `formatted${key.charAt(0).toUpperCase() + key.slice(1)}`;

    budgetSchema.virtual(formatName).get(function() {
      const value = this.get(key)
      return value !== null ? formatCurrency(value): null
    })
  };
};

// Static method to get active budgets
budgetSchema.statics.getActiveBudgets = async function (userId: mongoose.Types.ObjectId) {
  const now = new Date();

  return this.find({
    user: userId,
    isActive: true,
    startDate: { $lte: now },
    $or: [
      { endDate: { $exists: false } },
      { endDate: null },
      { endDate: { $gte: now } },
    ],
  });
};

budgetSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.amount = ret.formattedAmount;

    // delete the formatted field from returning
    delete ret.formattedAmount;

    return ret
  }
});
budgetSchema.set('toObject', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.amount = ret.formattedAmount;

    // delete the formatted field from returning
    delete ret.formattedAmount;

    return ret
  }
});

const Budget = mongoose.model<IBudget>('Budget', budgetSchema);
export default Budget;