import mongoose from 'mongoose';

const SplitSchema = new mongoose.Schema({
  memberId: {
    type: String,
    required: true,
  },
  memberName: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  amountPaise: {
    type: Number,
    required: true,
  },
  percentage: {
    type: Number,
    default: 0,
  },
});

const ExpenseSchema = new mongoose.Schema(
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
    description: {
      type: String,
      required: true,
      trim: true,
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
    category: {
      type: String,
      required: true,
      enum: ['Food', 'Hotel', 'Transport', 'Shopping', 'Entertainment', 'Fuel', 'Groceries', 'Other'],
      default: 'Food',
    },
    paidById: {
      type: String,
      required: true,
    },
    paidByName: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
    splitType: {
      type: String,
      enum: ['equal', 'unequal', 'percentage'],
      default: 'equal',
    },
    splits: [SplitSchema],
  },
  {
    timestamps: true,
    _id: false,
  }
);

export const Expense = mongoose.models.Expense || mongoose.model('Expense', ExpenseSchema);
