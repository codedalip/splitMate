import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Avatar } from '../ui/Avatar';
import { ArrowRight, CheckCircle2, DollarSign } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'sonner';

export const MarkSettledModal = ({
  isOpen,
  onClose,
  transaction,
  currency = 'INR',
  currencySymbol = '₹',
  onConfirmSettlement,
}) => {
  if (!transaction) return null;

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('Settled via UPI / Bank Transfer');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await onConfirmSettlement({
        fromMemberId: transaction.fromMemberId,
        toMemberId: transaction.toMemberId,
        amount: transaction.amount,
        date,
        notes,
        status: 'settled',
      });
      toast.success(
        `Marked ₹${transaction.amount} paid by ${transaction.fromMemberName} to ${transaction.toMemberName} as settled!`
      );
      onClose();
    } catch (err) {
      toast.error(err.message || 'Failed to settle debt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Settle Transaction"
      subtitle="Record payment and update group outstanding balances"
      maxWidth="max-w-md"
    >
      <form onSubmit={handleConfirm} className="space-y-4">
        {/* Payer -> Receiver Graphic */}
        <div className="p-4 bg-[#111111] border border-white/[0.08] rounded-2xl flex items-center justify-between">
          <div className="flex flex-col items-center gap-1.5 text-center">
            <Avatar name={transaction.fromMemberName} size="md" color="#334155" />
            <span className="text-xs font-bold text-white">
              {transaction.fromMemberName}
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              Payer
            </span>
          </div>

          <div className="flex flex-col items-center">
            <span className="text-sm font-black text-[#1E6EF3] mb-1">
              {formatCurrency(transaction.amount, currency, currencySymbol)}
            </span>
            <div className="w-16 h-0.5 bg-[#1E6EF3]/30 relative">
              <ArrowRight className="w-4 h-4 text-[#1E6EF3] absolute right-0 -top-2" />
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-center">
            <Avatar name={transaction.toMemberName} size="md" color="#1E6EF3" />
            <span className="text-xs font-bold text-white">
              {transaction.toMemberName}
            </span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
              Receiver
            </span>
          </div>
        </div>

        <Input
          type="date"
          label="Settlement Date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <Input
          label="Payment Note / Reference"
          placeholder="e.g. GPay UPI #90123847"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-2.5">
          <Button variant="outline" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="success"
            icon={CheckCircle2}
            loading={loading}
          >
            Mark as Settled
          </Button>
        </div>
      </form>
    </Modal>
  );
};
