import mongoose, { Schema, Document } from 'mongoose';
import { formatDate } from '../utils/date.utils';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'bill' | 'goal' | 'budget' | 'system';
  isRead: boolean;
  scheduledFor: Date;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema: Schema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ['bill', 'goal', 'budget', 'system'],
      required: true
    },
    isRead: {
      type: Boolean,
      default: false
    },
    scheduledFor: {
      type: Date,
      required: true,
      index: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true},
    toObject: { virtuals: true }
  }
);

// create a virtual response that formate the date
notificationSchema.virtual('formattedScheduledFor').get(function (this: INotification) {
  return formatDate(this.scheduledFor, 'DD-MM-YYYY HH:mm:ss');
})

notificationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.scheduledFor = ret.formattedScheduledFor;

    // delete the formatted field from returning
    delete ret.formattedScheduledFor;

    return ret
  }
});
notificationSchema.set('toObject', {
  virtuals: true,
  versionKey: false,
  transform: function (doc,ret) {
    // Replace original field with formatted field
    ret.scheduledFor = ret.formattedScheduledFor;

    // delete the formatted field from returning
    delete ret.formattedScheduledFor;

    return ret
  }
});

const Notification = mongoose.model<INotification>('Notification', notificationSchema);
export default Notification