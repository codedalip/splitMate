import React from 'react';
import { Card } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { ArrowUpRight, ArrowDownLeft, Check, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const BalanceCard = ({
  balance,
  currency = 'INR',
  currencySymbol = '₹',
  onSelectMember,
}) => {
  const isCreditor = balance.netBalance > 0;
  const isDebtor = balance.netBalance < 0;
  const isSettled = balance.netBalance === 0;

  return (
    <Card
      hoverEffect
      onClick={() => onSelectMember(balance)}
      className="p-5 flex flex-col justify-between"
    >
      <div>
        {/* Top: Avatar & Name & Status Badge */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <Avatar
              name={balance.memberName}
              color={balance.avatarColor}
              size="md"
            />
            <div>
              <h4 className="font-extrabold text-white text-sm">
                {balance.memberName}
              </h4>
              <span className="text-[11px] text-slate-400">
                {balance.expensesPaidCount} paid • {balance.expensesInvolvedCount} shared
              </span>
            </div>
          </div>

          <div>
            {isCreditor && (
              <Badge variant="success" size="sm">
                Gets back
              </Badge>
            )}
            {isDebtor && (
              <Badge variant="danger" size="sm">
                Owes
              </Badge>
            )}
            {isSettled && (
              <Badge variant="default" size="sm">
                Settled
              </Badge>
            )}
          </div>
        </div>

        {/* Big Net Balance Display */}
        <div className="p-3 rounded-xl bg-[#0D1320] border border-white/[0.06] mb-4 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">
            Net Balance
          </span>
          <span
            className={`text-xl font-black ${
              isCreditor
                ? 'text-[#1E6EF3]'
                : isDebtor
                ? 'text-white'
                : 'text-slate-400'
            }`}
          >
            {isCreditor && '+'}
            {formatCurrency(balance.netBalance, currency, currencySymbol)}
          </span>
        </div>

        {/* Breakdown Row */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-[#0D1320] border border-white/[0.05] p-2 rounded-lg">
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">
              Total Paid
            </span>
            <span className="font-bold text-white">
              {formatCurrency(balance.totalPaid, currency, currencySymbol)}
            </span>
          </div>
          <div className="bg-[#0D1320] border border-white/[0.05] p-2 rounded-lg">
            <span className="text-[10px] text-slate-400 font-semibold block uppercase">
              Total Share
            </span>
            <span className="font-bold text-white">
              {formatCurrency(balance.totalShare, currency, currencySymbol)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Details CTA */}
      <div className="pt-3 mt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#1E6EF3] font-semibold">
        <span>View breakdown</span>
        <ChevronRight className="w-4 h-4" />
      </div>
    </Card>
  );
};
