import { formatCurrency } from '../utils/format.utils';
import mongoose, { Schema, Document, Model } from 'mongoose';

export enum GoalStatus {
  ACTIVE = 'active',
  COMPLETED = 'completed',
  TERMINATED = 'terminated',
}

export interface IGoal extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  targetAmount: number;
  currentAmount: number;
  MonthlytargetAmount: number;
  startDate: Date;
  deadline: Date;
  category: string;
  notes?: string;
  isCompleted: boolean;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface GoalModel extends Model<IGoal> {
  getTotalTargetAmount(userId: mongoose.Types.ObjectId): Promise<number>;
  getTotalTargetSaved(userId: mongoose.Types.ObjectId): Promise<number>;
}

const GoalSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    targetAmount: {
      type: Number,
      required: true,
      min: 0
    },
    MonthlytargetAmount: {
      type: Number,
      required: true,
      min: 0
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    startDate: {
      type: Date,
      required: true
    },
    deadline: {
      type: Date,
      required: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    notes: {
      type: String,
      trim: true
    },
    isCompleted: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      default: GoalStatus.ACTIVE,
      enum: Object.values(GoalStatus),
    }
  },
  { timestamps: true }
);

// Virtual field to calculate progress percentage
GoalSchema.virtual('progressPercentage').get(function(this: IGoal) {
  return this.targetAmount > 0
    ? Math.min(Math.round((this.currentAmount / this.targetAmount) * 100), 100)
    : 0;
});
// Helper: auto-create flat virtuals for all Number fields with a `formatted` prefix
for (const [key, path] of Object.entries(GoalSchema.paths)){
  if (path.instance === 'Number'){
    const formatName = `formatted${key.charAt(0).toUpperCase() + key.slice(1)}`;

    GoalSchema.virtual(formatName).get(function() {
      const value = this.get(key)
      return value !== undefined && value !== null ? formatCurrency(value) : null;
    })
  };
};

// Pre-save hook to check if goal is completed
GoalSchema.pre('save', function(next) {
  if (this.currentAmount >= this.targetAmount && !this.isCompleted && this.status !== GoalStatus.COMPLETED) {
    this.isCompleted = true;
    this.status = GoalStatus.COMPLETED;
  }
  next();
});

// Pre-update hook to check if goal is completed
GoalSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as mongoose.UpdateQuery<any> | null;

  if (update && typeof update === 'object') {
    const currentAmount = update.currentAmount as number | undefined;
    const targetAmount = update.targetAmount as number | undefined;
    const isCompleted = update.isCompleted as boolean | undefined;
    const status = update.status as string | undefined;

    if (
      currentAmount !== undefined &&
      targetAmount !== undefined &&
      currentAmount >= targetAmount &&
      !isCompleted &&
      status !== GoalStatus.COMPLETED
    ) {
      update.isCompleted = true;
      update.status = GoalStatus.COMPLETED;
    }
  }

  next();
});

GoalSchema.statics.getTotalTargetAmount = async function (userId: mongoose.Types.ObjectId) {
  const result = await this.aggregate([
    {
      $match: {userId: new mongoose.Types.ObjectId(userId)}
    },
    {
      $group: {
        _id: null,
        totalTarget: { $sum: '$targetAmount'}
      }
    }
  ])
  return result[0]?.totalTarget || 0
}
GoalSchema.statics.getTotalTargetSaved = async function (userId: mongoose.Types.ObjectId) {
  const result = await this.aggregate([
    {
      $match: {userId: new mongoose.Types.ObjectId(userId)}
    },
    {
      $group: {
        _id: null,
        targetSaved: {$sum: '$currentAmount'}
      }
    }
  ])
  return result[0]?.targetSaved || 0
}

GoalSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.targetAmount = ret.formattedTargetAmount;
    ret.MonthlytargetAmount = ret.formattedMonthlytargetAmount;
    ret.currentAmount = ret.formattedCurrentAmount;

    // delete the formatted field from returning
    delete ret.formattedTargetAmount;
    delete ret.formattedMonthlytargetAmount;
    delete ret.formattedCurrentAmount;

    return ret
  }
});
GoalSchema.set('toObject', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.targetAmount = ret.formattedTargetAmount;
    ret.MonthlytargetAmount = ret.formattedMonthlytargetAmount;
    ret.currentAmount = ret.formattedCurrentAmount;

    // delete the formatted field from returning
    delete ret.formattedTargetAmount;
    delete ret.formattedMonthlytargetAmount;
    delete ret.formattedCurrentAmount;

    return ret
  }
});

export default mongoose.model<IGoal, GoalModel>('Goal', GoalSchema);