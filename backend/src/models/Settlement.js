import mongoose from 'mongoose';

const SettlementSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    groupId: {
      type: String,
      required: true,
      index: true,
    },
    fromMemberId: {
      type: String,
      required: true,
    },
    fromMemberName: {
      type: String,
      required: true,
    },
    toMemberId: {
      type: String,
      required: true,
    },
    toMemberName: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },
    amountPaise: {
      type: Number,
      required: true,
      min: 1,
    },
    date: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
    status: {
      type: String,
      enum: ['pending', 'settled'],
      default: 'settled',
    },
    settledAt: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    _id: false,
  }
);

export const Settlement = mongoose.models.Settlement || mongoose.model('Settlement', SettlementSchema);
