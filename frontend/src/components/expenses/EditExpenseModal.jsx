import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Avatar } from '../ui/Avatar';
import {
  Utensils,
  Hotel,
  Car,
  ShoppingBag,
  Film,
  Fuel,
  ShoppingCart,
  Receipt,
  CheckSquare,
  Square,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

const CATEGORIES = [
  { id: 'Food', label: 'Food & Dining', icon: Utensils, color: 'text-[#7EBDF7] bg-[#1E6EF3]/15' },
  { id: 'Hotel', label: 'Hotel & Stay', icon: Hotel, color: 'text-[#7EBDF7] bg-[#1E6EF3]/15' },
  { id: 'Transport', label: 'Transport', icon: Car, color: 'text-[#7EBDF7] bg-[#1E6EF3]/15' },
  { id: 'Fuel', label: 'Fuel / Gas', icon: Fuel, color: 'text-slate-300 bg-white/[0.08]' },
  { id: 'Groceries', label: 'Groceries', icon: ShoppingCart, color: 'text-slate-300 bg-white/[0.08]' },
  { id: 'Shopping', label: 'Shopping', icon: ShoppingBag, color: 'text-slate-300 bg-white/[0.08]' },
  { id: 'Entertainment', label: 'Entertainment', icon: Film, color: 'text-slate-300 bg-white/[0.08]' },
  { id: 'Other', label: 'General / Other', icon: Receipt, color: 'text-slate-300 bg-white/[0.08]' },
];

export const EditExpenseModal = ({
  isOpen,
  onClose,
  expense,
  group,
  onExpenseUpdated,
}) => {
  const members = group?.members || [];
  const symbol = group?.currencySymbol || '₹';

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [paidById, setPaidById] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [splitType, setSplitType] = useState('equal');
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [unequalSplits, setUnequalSplits] = useState({});
  const [percentageSplits, setPercentageSplits] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (expense) {
      setDescription(expense.description || '');
      setAmount(expense.amount ? expense.amount.toString() : '');
      setCategory(expense.category || 'Food');
      setPaidById(expense.paidById || (members[0]?.id || ''));
      setDate(expense.date || new Date().toISOString().split('T')[0]);
      setNotes(expense.notes || '');
      setSplitType(expense.splitType || 'equal');

      if (expense.splitType === 'equal') {
        const participantIds = expense.splits?.map((s) => s.memberId) || members.map((m) => m.id);
        setSelectedParticipants(participantIds);
      } else if (expense.splitType === 'unequal') {
        const u = {};
        members.forEach((m) => {
          const s = expense.splits?.find((item) => item.memberId === m.id);
          u[m.id] = s ? s.amount.toString() : '0';
        });
        setUnequalSplits(u);
      } else if (expense.splitType === 'percentage') {
        const p = {};
        members.forEach((m) => {
          const s = expense.splits?.find((item) => item.memberId === m.id);
          p[m.id] = s ? s.percentage.toString() : '0';
        });
        setPercentageSplits(p);
      }
    }
  }, [expense, members, isOpen]);

  const toggleParticipant = (memberId) => {
    if (selectedParticipants.includes(memberId)) {
      if (selectedParticipants.length <= 1) {
        toast.error('At least one member must participate');
        return;
      }
      setSelectedParticipants(selectedParticipants.filter((id) => id !== memberId));
    } else {
      setSelectedParticipants([...selectedParticipants, memberId]);
    }
  };

  const parsedAmount = parseFloat(amount) || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!description.trim() || parsedAmount <= 0) {
      toast.error('Please enter valid description and amount');
      return;
    }

    let payload = {
      description: description.trim(),
      amount: parsedAmount,
      category,
      paidById,
      date,
      notes: notes.trim(),
      splitType,
    };

    if (splitType === 'equal') {
      payload.participants = selectedParticipants;
    } else if (splitType === 'unequal') {
      payload.splits = members.map((m) => ({
        memberId: m.id,
        memberName: m.name,
        amount: parseFloat(unequalSplits[m.id]) || 0,
      }));
    } else if (splitType === 'percentage') {
      payload.splits = members.map((m) => ({
        memberId: m.id,
        memberName: m.name,
        percentage: parseFloat(percentageSplits[m.id]) || 0,
      }));
    }

    try {
      setLoading(true);
      await onExpenseUpdated(expense._id || expense.id, payload);
      toast.success('Expense updated successfully!');
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to update expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Expense"
      subtitle="Modify amount, category, payer or split participants"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <Input
              label="Expense Description *"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Amount ({symbol}) *
            </label>
            <div className="relative rounded-xl">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-bold">
                {symbol}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#111111] pl-8 pr-3.5 py-2.5 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                required
              />
            </div>
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                    isSelected
                      ? 'border-[#1E6EF3] bg-[#1E6EF3]/15 text-white ring-1 ring-[#1E6EF3]/40 font-semibold'
                      : 'border-white/[0.08] bg-[#111111] text-slate-300 hover:border-white/[0.2]'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-[#1E6EF3] text-white' : cat.color
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Paid By & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Paid By *
            </label>
            <select
              value={paidById}
              onChange={(e) => setPaidById(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2.5 text-sm text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
              required
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <Input
            type="date"
            label="Date *"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {/* Split Participants (Equal) */}
        {splitType === 'equal' && (
          <div className="bg-[#111111] p-3.5 rounded-2xl border border-white/[0.08]">
            <span className="block text-xs font-semibold text-slate-300 mb-2">
              Split Participants:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {members.map((member) => {
                const isChecked = selectedParticipants.includes(member.id);
                return (
                  <div
                    key={member.id}
                    onClick={() => toggleParticipant(member.id)}
                    className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer ${
                      isChecked
                        ? 'border-[#1E6EF3] bg-[#080808] text-white'
                        : 'border-white/[0.06] bg-[#080808] text-slate-500'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-4 h-4 text-[#1E6EF3]" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-600" />
                    )}
                    <Avatar name={member.name} color={member.avatarColor} size="xs" />
                    <span className="text-xs font-semibold">{member.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <Input
          label="Notes (Optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Update Expense
          </Button>
        </div>
      </form>
    </Modal>
  );
};
