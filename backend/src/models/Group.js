import mongoose from 'mongoose';

const MemberSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  avatarColor: {
    type: String,
    default: '#6366F1', // Indigo accent
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const GroupSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    destination: {
      type: String,
      default: '',
      trim: true,
    },
    startDate: {
      type: String,
      default: '',
    },
    endDate: {
      type: String,
      default: '',
    },
    currency: {
      type: String,
      default: 'INR',
    },
    currencySymbol: {
      type: String,
      default: '₹',
    },
    members: [MemberSchema],
  },
  {
    timestamps: true,
    _id: false,
  }
);

export const Group = mongoose.models.Group || mongoose.model('Group', GroupSchema);
