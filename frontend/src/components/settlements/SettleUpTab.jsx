import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { MarkSettledModal } from './MarkSettledModal';
import {
  CheckCircle2,
  ArrowRight,
  Sparkles,
  History,
  RotateCcw,
  Zap,
  Info,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../../utils/formatters';
import confetti from 'canvas-confetti';
import { toast } from 'sonner';

export const SettleUpTab = ({
  group,
  settlementsData,
  onRecordSettlement,
  onDeleteSettlement,
  currency = 'INR',
  currencySymbol = '₹',
}) => {
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const suggestedTransactions = settlementsData?.suggestedTransactions || [];
  const settlementHistory = settlementsData?.settlementHistory || [];
  const isFullySettled = suggestedTransactions.length === 0;

  // Trigger celebration confetti if fully settled
  useEffect(() => {
    if (isFullySettled && settlementHistory.length > 0) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isFullySettled, settlementHistory.length]);

  const handleOpenSettle = (trans) => {
    setSelectedTransaction(trans);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Algorithm explanation & status banner */}
      <div className="bg-gradient-to-r from-[#0A0E17] via-[#0D1320] to-[#1E6EF3]/25 border border-[#1E6EF3]/30 p-6 rounded-3xl text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#7EBDF7] text-xs font-semibold mb-2">
            <Zap className="w-3.5 h-3.5 text-[#1E6EF3]" />
            <span>Greedy Debt Simplification Engine</span>
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white">
            {isFullySettled
              ? 'All Balances Are Settled!'
              : `${suggestedTransactions.length} Transaction${
                  suggestedTransactions.length !== 1 ? 's' : ''
                } Needed to Settle Everything`}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl leading-relaxed">
            SplitMate automatically matches debtors with creditors to minimize the number
            of bank transfers needed.
          </p>
        </div>

        {isFullySettled && (
          <div className="flex items-center gap-2 bg-[#1E6EF3]/15 text-[#7EBDF7] border border-[#1E6EF3]/30 px-4 py-2 rounded-2xl text-xs font-bold">
            <CheckCircle2 className="w-5 h-5 text-[#1E6EF3]" />
            <span>100% Squared Away</span>
          </div>
        )}
      </div>

      {/* Suggested Settlements Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
            <span>Optimized Settlement Plan</span>
            <span className="text-xs font-bold bg-[#1E6EF3]/15 text-[#7EBDF7] px-2 py-0.5 rounded-lg border border-[#1E6EF3]/30">
              {suggestedTransactions.length} Pending
            </span>
          </h3>
        </div>

        {suggestedTransactions.length === 0 ? (
          <Card className="p-10 text-center border-dashed border-2 border-white/[0.12]">
            <div className="w-14 h-14 rounded-2xl bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#1E6EF3] flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-7 h-7" />
            </div>
            <h4 className="text-base font-extrabold text-white">
              Everyone is even!
            </h4>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              No outstanding debts or balances need settling in this group right now.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {suggestedTransactions.map((trans, index) => (
              <Card
                key={trans.id || index}
                className="p-4 sm:p-5 flex flex-col justify-between border-white/[0.08] hover:border-[#1E6EF3]/40 transition-all"
              >
                <div>
                  {/* From & To Member Visual Row */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={trans.fromMemberName} size="md" color="#334155" />
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                          PAYS
                        </span>
                        <h4 className="text-sm font-extrabold text-white">
                          {trans.fromMemberName}
                        </h4>
                      </div>
                    </div>

                    <div className="flex flex-col items-center px-2">
                      <div className="w-12 sm:w-16 h-0.5 bg-white/[0.15] relative my-2">
                        <ArrowRight className="w-4 h-4 text-[#1E6EF3] absolute -right-1 -top-2" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-right">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
                          RECEIVES
                        </span>
                        <h4 className="text-sm font-extrabold text-white">
                          {trans.toMemberName}
                        </h4>
                      </div>
                      <Avatar
                        name={trans.toMemberName}
                        size="md"
                        color="#1E6EF3"
                      />
                    </div>
                  </div>

                  {/* Amount Pill */}
                  <div className="p-3 bg-[#0D1320] border border-white/[0.06] rounded-xl flex items-center justify-between mb-4">
                    <span className="text-xs text-slate-400 font-medium">
                      Calculated Settlement
                    </span>
                    <span className="text-lg font-black text-[#1E6EF3]">
                      {formatCurrency(trans.amount, currency, currencySymbol)}
                    </span>
                  </div>
                </div>

                {/* Settle Action Button */}
                <Button
                  variant="primary"
                  size="sm"
                  icon={CheckCircle2}
                  onClick={() => handleOpenSettle(trans)}
                  className="w-full text-xs font-bold"
                >
                  Mark as Settled
                </Button>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Settlement History Log */}
      <div className="space-y-3 pt-4 border-t border-white/[0.08]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-[#1E6EF3]" />
            <span>Settlement History ({settlementHistory.length})</span>
          </h3>
        </div>

        {settlementHistory.length === 0 ? (
          <p className="text-xs text-slate-400 bg-[#0A0E17] p-6 rounded-2xl border border-white/[0.08] text-center">
            No payments have been recorded as settled yet.
          </p>
        ) : (
          <div className="bg-[#0A0E17] rounded-2xl border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
            {settlementHistory.map((s) => (
              <div
                key={s._id || s.id}
                className="p-4 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#1E6EF3] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      <strong>{s.fromMemberName}</strong> paid{' '}
                      <strong>{s.toMemberName}</strong>
                    </div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{formatDate(s.date || s.settledAt)}</span>
                      {s.notes && (
                        <>
                          <span>•</span>
                          <span>{s.notes}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-[#1E6EF3]">
                    {formatCurrency(s.amount, currency, currencySymbol)}
                  </span>
                  <button
                    onClick={() => onDeleteSettlement(s._id || s.id)}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                    title="Undo settlement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Settle Modal */}
      <MarkSettledModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        transaction={selectedTransaction}
        currency={currency}
        currencySymbol={currencySymbol}
        onConfirmSettlement={onRecordSettlement}
      />
    </div>
  );
};
