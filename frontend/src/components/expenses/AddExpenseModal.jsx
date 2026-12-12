import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Check, ChevronDown } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

const CATEGORIES = [
  'Food',
  'Hotel',
  'Transport',
  'Fuel',
  'Groceries',
  'Shopping',
  'Entertainment',
  'Other',
];

export const AddExpenseModal = ({
  isOpen,
  onClose,
  group,
  onExpenseAdded,
}) => {
  const members = group?.members || [];
  const symbol = group?.currencySymbol || '₹';

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [paidById, setPaidById] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [splitType, setSplitType] = useState('equal'); // 'equal' | 'unequal' | 'percentage'

  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [unequalSplits, setUnequalSplits] = useState({});
  const [percentageSplits, setPercentageSplits] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDate(new Date().toISOString().split('T')[0]);
    setShowMoreOptions(false);

    if (members.length > 0) {
      if (!paidById || !members.some((m) => m.id === paidById)) {
        setPaidById(members[0].id);
      }
      setSelectedParticipants(members.map((m) => m.id));

      const initialUnequal = {};
      const initialPercentage = {};
      const equalPct = (100 / members.length).toFixed(1);

      members.forEach((m) => {
        initialUnequal[m.id] = '';
        initialPercentage[m.id] = equalPct;
      });
      setUnequalSplits(initialUnequal);
      setPercentageSplits(initialPercentage);
    }
  }, [members, isOpen]);

  const toggleParticipant = (memberId) => {
    if (selectedParticipants.includes(memberId)) {
      if (selectedParticipants.length <= 1) {
        toast.error('At least one member must participate in the split');
        return;
      }
      setSelectedParticipants(selectedParticipants.filter((id) => id !== memberId));
    } else {
      setSelectedParticipants([...selectedParticipants, memberId]);
    }
  };

  const parsedAmount = parseFloat(amount) || 0;

  const totalUnequalAllocated = Object.values(unequalSplits).reduce(
    (acc, val) => acc + (parseFloat(val) || 0),
    0
  );
  const unequalDiff = parsedAmount - totalUnequalAllocated;

  const totalPercentageAllocated = Object.values(percentageSplits).reduce(
    (acc, val) => acc + (parseFloat(val) || 0),
    0
  );
  const percentageDiff = 100 - totalPercentageAllocated;

  const perPersonShare =
    parsedAmount > 0 && selectedParticipants.length > 0
      ? parsedAmount / selectedParticipants.length
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!description.trim()) {
      toast.error('Please enter a description');
      return;
    }

    if (parsedAmount <= 0) {
      toast.error('Amount must be greater than zero');
      return;
    }

    if (!paidById) {
      toast.error('Please select who paid');
      return;
    }

    const payload = {
      description: description.trim(),
      amount: parsedAmount,
      category,
      paidById,
      date,
      notes: notes.trim(),
      splitType,
    };

    if (splitType === 'equal') {
      if (selectedParticipants.length === 0) {
        toast.error('At least one participant must be selected');
        return;
      }
      payload.participants = selectedParticipants;
    } else if (splitType === 'unequal') {
      if (Math.abs(unequalDiff) > 0.01) {
        toast.error(
          `Amounts must add up to ${symbol}${parsedAmount.toFixed(2)} (currently ${symbol}${totalUnequalAllocated.toFixed(2)})`
        );
        return;
      }
      payload.splits = members.map((m) => ({
        memberId: m.id,
        memberName: m.name,
        amount: parseFloat(unequalSplits[m.id]) || 0,
      }));
    } else if (splitType === 'percentage') {
      if (Math.abs(percentageDiff) > 0.05) {
        toast.error(
          `Percentages must total 100% (currently ${totalPercentageAllocated.toFixed(1)}%)`
        );
        return;
      }
      payload.splits = members.map((m) => ({
        memberId: m.id,
        memberName: m.name,
        percentage: parseFloat(percentageSplits[m.id]) || 0,
      }));
    }

    try {
      setLoading(true);
      await onExpenseAdded(group._id || group.id, payload);
      toast.success('Expense added');
      setDescription('');
      setAmount('');
      setNotes('');
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to add expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Expense"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Description & Amount */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Description
            </label>
            <input
              type="text"
              placeholder="e.g. Dinner, Cab, Groceries"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Amount
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 text-sm font-semibold">
                {symbol}
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#111111] pl-8 pr-3 py-2.5 text-sm font-semibold text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                required
              />
            </div>
          </div>
        </div>

        {/* Paid By & Category */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Paid by
            </label>
            <select
              value={paidById}
              onChange={(e) => setPaidById(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
              required
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Split Controls */}
        <div className="pt-2 border-t border-white/[0.08] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">Split</span>
            <div className="inline-flex rounded-xl p-1 bg-[#111111] border border-white/[0.08]">
              {[
                { id: 'equal', label: 'Equal' },
                { id: 'unequal', label: `Exact (${symbol})` },
                { id: 'percentage', label: '%' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSplitType(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    splitType === tab.id
                      ? 'bg-[#1E6EF3] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Equal Split: Compact Toggle Pills */}
          {splitType === 'equal' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {members.map((member) => {
                  const isSelected = selectedParticipants.includes(member.id);
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => toggleParticipant(member.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors ${
                        isSelected
                          ? 'border-[#1E6EF3] bg-[#1E6EF3]/15 text-white'
                          : 'border-white/[0.08] bg-[#111111] text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#1E6EF3]" />}
                      <span>{member.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {selectedParticipants.length} of {members.length} selected
                  {parsedAmount > 0 && (
                    <>
                      {' · '}
                      <span className="text-white font-semibold">
                        {formatCurrency(perPersonShare, group?.currency, symbol)}
                      </span>{' '}
                      each
                    </>
                  )}
                </span>
                {selectedParticipants.length < members.length && (
                  <button
                    type="button"
                    onClick={() => setSelectedParticipants(members.map((m) => m.id))}
                    className="text-[#1E6EF3] hover:text-white font-medium transition-colors"
                  >
                    Select all
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Unequal Split */}
          {splitType === 'unequal' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Amount per person</span>
                <span className={Math.abs(unequalDiff) < 0.01 ? 'text-[#1E6EF3] font-semibold' : 'text-white font-semibold'}>
                  {Math.abs(unequalDiff) < 0.01
                    ? 'Balanced'
                    : unequalDiff > 0
                    ? `${symbol}${unequalDiff.toFixed(2)} left`
                    : `${symbol}${Math.abs(unequalDiff).toFixed(2)} over`}
                </span>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-3 py-1.5 px-3 rounded-xl bg-[#111111] border border-white/[0.08]"
                  >
                    <span className="text-xs font-medium text-white truncate">
                      {member.name}
                    </span>
                    <div className="relative w-28">
                      <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-500 text-xs">
                        {symbol}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={unequalSplits[member.id] || ''}
                        onChange={(e) =>
                          setUnequalSplits((prev) => ({
                            ...prev,
                            [member.id]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-white/[0.08] bg-[#080808] text-white pl-6 pr-2 py-1 text-xs font-semibold text-right focus:outline-none focus:ring-1 focus:ring-[#1E6EF3]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Percentage Split */}
          {splitType === 'percentage' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Share percentage</span>
                <span className={Math.abs(percentageDiff) < 0.05 ? 'text-[#1E6EF3] font-semibold' : 'text-white font-semibold'}>
                  {Math.abs(percentageDiff) < 0.05
                    ? '100%'
                    : `${totalPercentageAllocated.toFixed(1)}% / 100%`}
                </span>
              </div>
              <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                {members.map((member) => {
                  const pct = parseFloat(percentageSplits[member.id]) || 0;
                  const share = (parsedAmount * pct) / 100;
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between gap-3 py-1.5 px-3 rounded-xl bg-[#111111] border border-white/[0.08]"
                    >
                      <span className="text-xs font-medium text-white truncate">
                        {member.name}
                      </span>
                      <div className="flex items-center gap-2">
                        {parsedAmount > 0 && (
                          <span className="text-[11px] text-slate-400">
                            {formatCurrency(share, group?.currency, symbol)}
                          </span>
                        )}
                        <div className="relative w-20">
                          <input
                            type="number"
                            step="0.5"
                            placeholder="0"
                            value={percentageSplits[member.id] || ''}
                            onChange={(e) =>
                              setPercentageSplits((prev) => ({
                                ...prev,
                                [member.id]: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-white/[0.08] bg-[#080808] text-white pr-5 pl-2 py-1 text-xs font-semibold text-right focus:outline-none focus:ring-1 focus:ring-[#1E6EF3]"
                          />
                          <span className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 text-xs">
                            %
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Optional Date & Notes Toggle */}
        <div>
          <button
            type="button"
            onClick={() => setShowMoreOptions((prev) => !prev)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            <span>{showMoreOptions ? 'Hide date & note' : '+ Add date or note'}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showMoreOptions ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showMoreOptions && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2.5">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Note (optional)
                </label>
                <input
                  type="text"
                  placeholder="Optional note"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-white/[0.1] bg-[#111111] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Submit Actions */}
        <div className="pt-3 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Save Expense
          </Button>
        </div>
      </form>
    </Modal>
  );
};
