import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { CategoryBadge } from '../expenses/CategoryBadge';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const MemberDetailDrawer = ({
  isOpen,
  onClose,
  memberBalance,
  expenses = [],
  currency = 'INR',
  currencySymbol = '₹',
}) => {
  const [activeView, setActiveView] = useState('shares');

  const memberId = memberBalance?.memberId;
  const paidExpenses = memberId ? expenses.filter((e) => e.paidById === memberId) : [];
  const sharedExpenses = memberId
    ? expenses.filter((e) => e.splits && e.splits.some((s) => s.memberId === memberId))
    : [];

  useEffect(() => {
    if (isOpen) {
      setActiveView(sharedExpenses.length > 0 ? 'shares' : 'paid');
    }
  }, [isOpen, memberId, sharedExpenses.length]);

  if (!memberBalance) return null;

  const isCreditor = memberBalance.netBalance > 0;
  const isDebtor = memberBalance.netBalance < 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={memberBalance.memberName}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Member Net Summary */}
        <div className="p-4 rounded-2xl bg-[#111111] border border-white/[0.08] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              name={memberBalance.memberName}
              color={memberBalance.avatarColor}
              size="md"
            />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-white truncate">
                {memberBalance.memberName}
              </div>
              <div className="text-xs text-slate-500">
                {isCreditor ? 'Gets back' : isDebtor ? 'Owes group' : 'All settled'}
              </div>
            </div>
          </div>

          <div
            className={`text-lg font-semibold tabular-nums shrink-0 ${
              isCreditor
                ? 'text-[#1E6EF3]'
                : isDebtor
                ? 'text-white'
                : 'text-slate-400'
            }`}
          >
            {isCreditor && '+'}
            {formatCurrency(memberBalance.netBalance, currency, currencySymbol)}
          </div>
        </div>

        {/* Paid vs Share Summary Strip */}
        <div className="grid grid-cols-2 divide-x divide-white/[0.08] rounded-2xl bg-[#111111] border border-white/[0.08]">
          <div className="p-3.5">
            <div className="text-xs text-slate-400">Paid</div>
            <div className="text-base font-semibold text-white tabular-nums mt-0.5">
              {formatCurrency(memberBalance.totalPaid, currency, currencySymbol)}
            </div>
          </div>
          <div className="p-3.5">
            <div className="text-xs text-slate-400">Share</div>
            <div className="text-base font-semibold text-white tabular-nums mt-0.5">
              {formatCurrency(memberBalance.totalShare, currency, currencySymbol)}
            </div>
          </div>
        </div>

        {/* Segmented Switcher: Shares | Paid */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#111111] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setActiveView('shares')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeView === 'shares'
                  ? 'bg-[#1E6EF3] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Shares ({sharedExpenses.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveView('paid')}
              className={`py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeView === 'paid'
                  ? 'bg-[#1E6EF3] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Paid ({paidExpenses.length})
            </button>
          </div>

          <div className="rounded-2xl bg-[#111111] border border-white/[0.08] divide-y divide-white/[0.06] max-h-60 overflow-y-auto">
            {activeView === 'shares' ? (
              sharedExpenses.length === 0 ? (
                <div className="p-5 text-center text-xs text-slate-500">
                  No shared bills yet.
                </div>
              ) : (
                sharedExpenses.map((exp) => {
                  const mySplit = exp.splits?.find((s) => s.memberId === memberId);
                  return (
                    <div
                      key={exp._id || exp.id}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium text-white truncate">
                            {exp.description}
                          </span>
                          <CategoryBadge category={exp.category} size="xs" />
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Paid by {exp.paidByName} · {formatDate(exp.date)}
                        </div>
                      </div>
                      <span className="text-sm font-semibold text-[#1E6EF3] tabular-nums shrink-0">
                        {formatCurrency(mySplit?.amount || 0, currency, currencySymbol)}
                      </span>
                    </div>
                  );
                })
              )
            ) : paidExpenses.length === 0 ? (
              <div className="p-5 text-center text-xs text-slate-500">
                No direct payments yet.
              </div>
            ) : (
              paidExpenses.map((exp) => (
                <div
                  key={exp._id || exp.id}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-white truncate">
                        {exp.description}
                      </span>
                      <CategoryBadge category={exp.category} size="xs" />
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {formatDate(exp.date)}
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-[#1E6EF3] tabular-nums shrink-0">
                    {formatCurrency(exp.amount, currency, currencySymbol)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/[0.08] flex justify-end">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
};
