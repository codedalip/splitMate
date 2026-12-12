import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Avatar } from '../components/ui/Avatar';
import { CategoryBadge } from '../components/expenses/CategoryBadge';
import { MemberDetailDrawer } from '../components/balances/MemberDetailDrawer';
import { MarkSettledModal } from '../components/settlements/MarkSettledModal';
import {
  Plus,
  Edit2,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Receipt,
  UserPlus,
  ChevronRight,
} from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';

export const GroupDetailPage = ({
  group,
  expenses = [],
  balances = [],
  settlementsData,
  onOpenAddExpense,
  onOpenEditExpense,
  onDeleteExpense,
  onOpenEditGroup,
  onOpenAddMember,
  onDeleteGroup,
  onRecordSettlement,
  onDeleteSettlement,
}) => {
  const [selectedMemberBalance, setSelectedMemberBalance] = useState(null);
  const [isMemberDrawerOpen, setIsMemberDrawerOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);

  const members = group?.members || [];
  const symbol = group?.currencySymbol || '₹';
  const currency = group?.currency || 'INR';

  const totalGroupExpenditure = expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
  const suggestedTransactions = settlementsData?.suggestedTransactions || [];
  const settlementHistory = settlementsData?.settlementHistory || [];

  const handleMemberClick = (memberBal) => {
    setSelectedMemberBalance(memberBal);
    setIsMemberDrawerOpen(true);
  };

  const handleOpenSettle = (trans) => {
    setSelectedTransaction(trans);
    setIsSettleModalOpen(true);
  };

  return (
    <div className="max-w-6xl mx-auto py-2 sm:py-4 space-y-6">
      {/* Compact Group Summary Header */}
      <Card className="p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2.5 min-w-0">
            <div className="flex items-center gap-3 flex-wrap">
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                {group.name}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onOpenEditGroup(group)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                  title="Edit group"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteGroup(group)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                  title="Delete group"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Member Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              {members.map((m) => (
                <span
                  key={m.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111111] border border-white/[0.08] text-xs font-medium text-slate-200"
                >
                  <Avatar name={m.name} color={m.avatarColor} size="xs" />
                  <span>{m.name}</span>
                </span>
              ))}
              <button
                type="button"
                onClick={onOpenAddMember}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-dashed border-white/[0.18] hover:border-[#1E6EF3] text-xs font-semibold text-slate-400 hover:text-[#1E6EF3] transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5 pt-3 md:pt-0 border-t md:border-t-0 border-white/[0.06] shrink-0">
            <div className="md:text-right">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Total Spent
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#1E6EF3]">
                {formatCurrency(totalGroupExpenditure, currency, symbol)}
              </span>
            </div>

            <Button
              variant="primary"
              size="md"
              icon={Plus}
              onClick={onOpenAddExpense}
              className="text-xs sm:text-sm font-bold"
            >
              Add Expense
            </Button>
          </div>
        </div>
      </Card>

      {/* Main Single-Page Two-Column Workspace: Expenses | Live Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: EXPENSES LIST */}
        <div className="lg:col-span-7 space-y-3">
          <div className="h-7 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white tracking-tight">
                Expenses
              </h3>
              <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-xs font-medium text-slate-400 tabular-nums">
                {expenses.length}
              </span>
            </div>
            {expenses.length > 0 && (
              <button
                type="button"
                onClick={onOpenAddExpense}
                className="text-xs font-medium text-[#1E6EF3] hover:text-white inline-flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add bill</span>
              </button>
            )}
          </div>

          <div className="bg-[#080808] rounded-2xl border border-white/[0.08] overflow-hidden">
            {expenses.length === 0 ? (
              <div className="py-12 px-6 text-center">
                <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-400 flex items-center justify-center mx-auto mb-3">
                  <Receipt className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-semibold text-white mb-4">No expenses yet</h4>
                <Button variant="primary" size="sm" icon={Plus} onClick={onOpenAddExpense}>
                  Add Expense
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {expenses.map((exp) => (
                  <div
                    key={exp._id || exp.id}
                    className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-white/[0.025] transition-colors group"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium text-white truncate">
                          {exp.description}
                        </span>
                        <CategoryBadge category={exp.category} size="xs" />
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                        <span>
                          Paid by <span className="text-slate-300">{exp.paidByName}</span>
                        </span>
                        <span>·</span>
                        <span className="capitalize">{exp.splitType}</span>
                        <span>·</span>
                        <span>{formatDate(exp.date)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-white tabular-nums">
                        {formatCurrency(exp.amount, currency, symbol)}
                      </span>
                      <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onOpenEditExpense(exp)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                          title="Edit expense"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteExpense(exp)}
                          className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                          title="Delete expense"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: LIVE RESULTS (WHO OWES WHOM + BALANCES) */}
        <div className="lg:col-span-5 space-y-5">
          {/* 1. Who Owes Whom (Settlement Plan) */}
          <div className="space-y-3">
            <div className="h-7 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white tracking-tight">
                  Who owes whom
                </h3>
                {suggestedTransactions.length > 0 && (
                  <span className="px-2 py-0.5 rounded-md bg-[#1E6EF3]/15 text-xs font-medium text-[#7EBDF7] tabular-nums">
                    {suggestedTransactions.length}
                  </span>
                )}
              </div>
            </div>

            <div className="bg-[#080808] rounded-2xl border border-white/[0.08] overflow-hidden">
              {suggestedTransactions.length === 0 ? (
                <div className="p-4 flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] text-slate-400 flex items-center justify-center shrink-0">
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        expenses.length > 0 ? 'text-[#1E6EF3]' : 'text-slate-500'
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">
                      {expenses.length === 0 ? 'No balances yet' : 'All settled up'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  {suggestedTransactions.map((trans, idx) => (
                    <div
                      key={trans.id || idx}
                      className="px-4 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-sm font-medium text-white flex-wrap">
                          <span className="truncate">{trans.fromMemberName}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">{trans.toMemberName}</span>
                        </div>
                        <span className="text-sm font-semibold text-[#1E6EF3] tabular-nums block mt-0.5">
                          {formatCurrency(trans.amount, currency, symbol)}
                        </span>
                      </div>

                      <Button
                        variant="primary"
                        size="xs"
                        onClick={() => handleOpenSettle(trans)}
                        className="shrink-0"
                      >
                        Settle
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 2. Individual Member Balances */}
          <div className="space-y-3">
            <div className="h-7 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white tracking-tight">
                Balances
              </h3>
              <span className="text-xs text-slate-500">Select for breakdown</span>
            </div>

            <div className="bg-[#080808] rounded-2xl border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
              {balances.map((b) => {
                const isCreditor = b.netBalance > 0;
                const isDebtor = b.netBalance < 0;
                return (
                  <div
                    key={b.memberId}
                    onClick={() => handleMemberClick(b)}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-white/[0.03] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={b.memberName} color={b.avatarColor} size="sm" />
                      <div className="min-w-0">
                        <span className="text-sm font-medium text-white block truncate">
                          {b.memberName}
                        </span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          Paid {formatCurrency(b.totalPaid, currency, symbol)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <span
                          className={`text-sm font-semibold tabular-nums block ${
                            isCreditor
                              ? 'text-[#1E6EF3]'
                              : isDebtor
                              ? 'text-white'
                              : 'text-slate-400'
                          }`}
                        >
                          {isCreditor && '+'}
                          {formatCurrency(b.netBalance, currency, symbol)}
                        </span>
                        <span
                          className={`text-[11px] font-medium block ${
                            isCreditor
                              ? 'text-[#7EBDF7]'
                              : isDebtor
                              ? 'text-slate-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {isCreditor ? 'Gets back' : isDebtor ? 'Owes' : 'Settled'}
                        </span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-300 transition-colors" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Settled History (only shown if settlements exist) */}
          {settlementHistory.length > 0 && (
            <div className="space-y-3">
              <div className="h-7 flex items-center gap-2">
                <h3 className="text-sm font-semibold text-white tracking-tight">
                  Settled
                </h3>
                <span className="px-2 py-0.5 rounded-md bg-white/[0.06] text-xs font-medium text-slate-400 tabular-nums">
                  {settlementHistory.length}
                </span>
              </div>

              <div className="bg-[#080808] rounded-2xl border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden">
                {settlementHistory.map((s) => (
                  <div
                    key={s._id || s.id}
                    className="px-4 py-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="text-slate-200 font-medium block truncate">
                        {s.fromMemberName} paid {s.toMemberName}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {formatDate(s.date || s.settledAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-semibold text-[#1E6EF3] tabular-nums">
                        {formatCurrency(s.amount, currency, symbol)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteSettlement(s._id || s.id)}
                        className="p-1 text-slate-500 hover:text-white rounded-md hover:bg-white/[0.08]"
                        title="Undo settlement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Member Details Drawer */}
      <MemberDetailDrawer
        isOpen={isMemberDrawerOpen}
        onClose={() => setIsMemberDrawerOpen(false)}
        memberBalance={selectedMemberBalance}
        expenses={expenses}
        currency={currency}
        currencySymbol={symbol}
      />

      {/* Mark Settled Modal */}
      <MarkSettledModal
        isOpen={isSettleModalOpen}
        onClose={() => setIsSettleModalOpen(false)}
        transaction={selectedTransaction}
        currency={currency}
        currencySymbol={symbol}
        onConfirmSettlement={onRecordSettlement}
      />
    </div>
  );
};
