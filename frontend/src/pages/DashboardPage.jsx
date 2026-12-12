import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { CategoryBadge } from '../components/expenses/CategoryBadge';
import {
  Users2,
  Receipt,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  MapPin,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { formatCurrency, formatDate } from '../utils/formatters';

const PIE_COLORS = [
  '#1E6EF3', '#7EBDF7', '#BADBFB', '#FFFFFF', '#94A3B8', '#64748B', '#3D86F5', '#155cbf'
];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#0A0E17',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#FFFFFF',
  fontSize: '12px',
};

export const DashboardPage = ({
  stats,
  onNavigate,
  onOpenGroup,
  onOpenCreateGroup,
  onSeedDemo,
  seeding,
}) => {
  const recentGroups = stats?.recentGroups || [];
  const recentTransactions = stats?.recentTransactions || [];
  const monthlyTrend = stats?.monthlyTrend || [];
  const categoryDistribution = stats?.categoryDistribution || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0A0E17] via-[#0D1320] to-[#1E6EF3]/25 border border-[#1E6EF3]/30 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E6EF3]/15 border border-[#1E6EF3]/30 text-[#7EBDF7] text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[#1E6EF3]" />
            Fintech Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Smart Expense Overview
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
            Track multi-group balances, monitor monthly spending trends, and settle balances instantly.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={onSeedDemo}
            loading={seeding}
            className="text-xs"
          >
            Reset Demo Data
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={PlusCircle}
            onClick={onOpenCreateGroup}
            className="text-xs sm:text-sm font-bold"
          >
            New Group
          </Button>
        </div>
      </div>

      {/* Top 5 KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Groups */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Groups
            </span>
            <Users2 className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-2xl font-black text-white">
            {stats?.totalGroups || 0}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Active workspaces</span>
        </Card>

        {/* Total Expenses */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Bills
            </span>
            <Receipt className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-2xl font-black text-white">
            {stats?.totalExpenses || 0}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Logged expenses</span>
        </Card>

        {/* Total Spending */}
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Spending
            </span>
            <Wallet className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-xl font-black text-white truncate">
            {formatCurrency(stats?.totalSpending || 0)}
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block">Across all groups</span>
        </Card>

        {/* Money Paid */}
        <Card className="p-4 sm:p-5 border-[#1E6EF3]/25">
          <div className="flex items-center justify-between text-[#7EBDF7] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Paid Out
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-xl font-black text-white truncate">
            {formatCurrency((stats?.totalSpending || 0) * 0.55)}
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Member payments</span>
        </Card>

        {/* Net Settlement Standing */}
        <Card className="p-4 sm:p-5 bg-[#1E6EF3]/10 border-[#1E6EF3]/30">
          <div className="flex items-center justify-between text-[#7EBDF7] mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Settlements
            </span>
            <TrendingUp className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-xl font-black text-[#1E6EF3]">
            Active
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">Min-cash-flow enabled</span>
        </Card>
      </div>

      {/* Main Grid: Recent Groups & Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Recent Groups & Chart */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent Groups */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white tracking-tight">
                Recent Groups
              </h3>
              <button
                onClick={() => onNavigate('groups')}
                className="text-xs font-semibold text-[#1E6EF3] hover:text-white flex items-center gap-1 transition-colors"
              >
                <span>View all</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentGroups.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No groups created yet. Click "New Group" or "Reset Demo Data" above!
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentGroups.map((group) => (
                  <div
                    key={group.id}
                    onClick={() => onOpenGroup(group.id)}
                    className="p-3.5 rounded-xl bg-[#0D1320] border border-white/[0.06] hover:border-[#1E6EF3]/40 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#1E6EF3]/15 text-[#1E6EF3] border border-[#1E6EF3]/30 font-extrabold flex items-center justify-center shrink-0 group-hover:bg-[#1E6EF3] group-hover:text-white transition-colors">
                        {group.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-white truncate group-hover:text-[#7EBDF7] transition-colors">
                          {group.name}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
                          {group.destination && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-500" />
                              {group.destination}
                            </span>
                          )}
                          <span>•</span>
                          <span>{group.memberCount} members</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-sm font-extrabold text-white block">
                        {formatCurrency(group.totalAmount || 0, 'INR', group.currencySymbol)}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {group.totalExpensesCount || 0} bills
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Monthly Expense Trend Chart */}
          <Card className="p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle>Monthly Expense Trends</CardTitle>
            </CardHeader>
            <div className="h-60 w-full">
              {monthlyTrend.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No monthly spending data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                    <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                    <Tooltip
                      contentStyle={DARK_TOOLTIP_STYLE}
                      itemStyle={{ color: '#7EBDF7' }}
                      formatter={(value) => [formatCurrency(value), 'Total Spent']}
                    />
                    <Bar dataKey="amount" fill="#1E6EF3" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column (1 Col): Category Distribution & Recent Transactions */}
        <div className="space-y-6">
          {/* Category Distribution Chart */}
          <Card className="p-5">
            <CardHeader className="p-0 pb-4">
              <CardTitle>Spending by Category</CardTitle>
            </CardHeader>
            <div className="h-52 w-full">
              {categoryDistribution.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-slate-500">
                  No categories recorded yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="amount"
                      nameKey="name"
                    >
                      {categoryDistribution.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={PIE_COLORS[index % PIE_COLORS.length]}
                          stroke="#0A0E17"
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={DARK_TOOLTIP_STYLE}
                      itemStyle={{ color: '#FFFFFF' }}
                      formatter={(value) => [formatCurrency(value), 'Spent']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </Card>

          {/* Recent Activity / Transactions */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-extrabold text-white tracking-tight">
                Recent Transactions
              </h3>
              <button
                onClick={() => onNavigate('expenses')}
                className="text-xs font-semibold text-[#1E6EF3] hover:text-white transition-colors"
              >
                All Bills
              </button>
            </div>

            {recentTransactions.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No bills recorded yet
              </div>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {recentTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-2.5 rounded-xl bg-[#0D1320] border border-white/[0.06] flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {tx.description}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {tx.paidByName} • {formatDate(tx.date)}
                      </div>
                    </div>
                    <span className="text-xs font-black text-[#1E6EF3] shrink-0">
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
