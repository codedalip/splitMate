import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { CategoryBadge } from '../expenses/CategoryBadge';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import {
  Download,
  Printer,
  TrendingUp,
  Receipt,
  Users,
  Award,
  Wallet,
} from 'lucide-react';
import { formatCurrency, formatDate, exportToCsv } from '../../utils/formatters';

const CHART_COLORS = [
  '#1E6EF3', '#7EBDF7', '#BADBFB', '#FFFFFF', '#94A3B8', '#64748B', '#3D86F5', '#155cbf'
];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: '#0A0E17',
  border: '1px solid rgba(255,255,255,0.12)',
  borderRadius: '12px',
  color: '#FFFFFF',
  fontSize: '12px',
};

export const ReportView = ({
  group,
  reportData,
  expenses = [],
  currency = 'INR',
  currencySymbol = '₹',
}) => {
  const summary = reportData?.summary || {};
  const categoryBreakdown = reportData?.categoryBreakdown || [];
  const memberContributions = reportData?.memberContributions || [];
  const dailySpending = reportData?.dailySpending || [];

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    if (!expenses.length) return;
    const rows = expenses.map((e) => ({
      ExpenseID: e._id || e.id,
      Description: e.description,
      Category: e.category,
      Amount: e.amount,
      Currency: currency,
      PaidBy: e.paidByName,
      Date: e.date,
      SplitType: e.splitType,
      Notes: e.notes || '',
    }));
    exportToCsv(`${group?.name || 'Group'}_Expense_Report`, rows);
  };

  return (
    <div className="space-y-6 print-page">
      {/* Top Header & Export Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-xl font-extrabold text-white tracking-tight">
            Financial Reports & Analytics
          </h2>
          <p className="text-xs text-slate-400">
            Comprehensive breakdown of spending habits, individual shares, and category distributions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={Download}
            onClick={handleExportCsv}
            className="text-xs"
          >
            Export CSV
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Printer}
            onClick={handlePrint}
            className="text-xs"
          >
            Print / PDF Report
          </Button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Spending
            </span>
            <Wallet className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {formatCurrency(summary.totalSpending || 0, currency, currencySymbol)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Across {summary.totalExpensesCount || 0} bills
          </span>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Avg Per Person
            </span>
            <Users className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {formatCurrency(summary.averagePerMember || 0, currency, currencySymbol)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {group?.members?.length || 0} active members
          </span>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Highest Expense
            </span>
            <Award className="w-4 h-4 text-[#7EBDF7]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white truncate">
            {summary.highestExpense
              ? formatCurrency(summary.highestExpense.amount, currency, currencySymbol)
              : '₹0.00'}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block truncate">
            {summary.highestExpense?.description || 'None yet'}
          </span>
        </Card>

        <Card className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Expenses
            </span>
            <Receipt className="w-4 h-4 text-[#1E6EF3]" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-white">
            {summary.totalExpensesCount || 0}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Recorded in group
          </span>
        </Card>
      </div>

      {/* Charts Grid: Spending by Category & Member Spending Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution Chart */}
        <Card className="p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <div className="h-64 w-full">
            {categoryBreakdown.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No expense categories recorded yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="amount"
                    nameKey="category"
                  >
                    {categoryBreakdown.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                        stroke="#0A0E17"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={DARK_TOOLTIP_STYLE}
                    itemStyle={{ color: '#FFFFFF' }}
                    formatter={(value) => [
                      formatCurrency(value, currency, currencySymbol),
                      'Total Spent',
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
                </RechartsPieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        {/* Member Spending vs Share Bar Chart */}
        <Card className="p-5">
          <CardHeader className="p-0 pb-4">
            <CardTitle>Member Contribution vs Share</CardTitle>
          </CardHeader>
          <div className="h-64 w-full">
            {memberContributions.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500">
                No member activity recorded yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={memberContributions} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                  <Tooltip
                    contentStyle={DARK_TOOLTIP_STYLE}
                    itemStyle={{ color: '#FFFFFF' }}
                    formatter={(value) => [
                      formatCurrency(value, currency, currencySymbol),
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', color: '#94A3B8' }} />
                  <Bar
                    dataKey="paidAmount"
                    name="Amount Paid"
                    fill="#1E6EF3"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="shareAmount"
                    name="Expense Share"
                    fill="#7EBDF7"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Daily Spending Timeline Chart */}
      <Card className="p-5">
        <CardHeader className="p-0 pb-4">
          <CardTitle>Daily Spending Timeline</CardTitle>
        </CardHeader>
        <div className="h-64 w-full">
          {dailySpending.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs text-slate-500">
              No daily expenses to display
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySpending}>
                <defs>
                  <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1E6EF3" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#1E6EF3" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} stroke="rgba(255,255,255,0.1)" />
                <Tooltip
                  contentStyle={DARK_TOOLTIP_STYLE}
                  itemStyle={{ color: '#7EBDF7' }}
                  formatter={(value) => [
                    formatCurrency(value, currency, currencySymbol),
                    'Daily Spending',
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#1E6EF3"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#spendingGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
};
