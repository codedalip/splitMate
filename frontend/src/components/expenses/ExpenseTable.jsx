import React, { useState, useMemo } from 'react';
import { CategoryBadge } from './CategoryBadge';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Edit2,
  Trash2,
  Calendar,
  Users,
  Info,
} from 'lucide-react';
import { formatCurrency, formatDate, exportToCsv } from '../../utils/formatters';

export const ExpenseTable = ({
  expenses = [],
  members = [],
  currency = 'INR',
  currencySymbol = '₹',
  onEditExpense,
  onDeleteExpense,
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedMember, setSelectedMember] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date' | 'amount'
  const [sortOrder, setSortOrder] = useState('desc'); // 'asc' | 'desc'

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      // Search text
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchDesc = e.description?.toLowerCase().includes(q);
        const matchPayer = e.paidByName?.toLowerCase().includes(q);
        const matchCat = e.category?.toLowerCase().includes(q);
        const matchNotes = e.notes?.toLowerCase().includes(q);
        if (!matchDesc && !matchPayer && !matchCat && !matchNotes) return false;
      }

      // Category filter
      if (selectedCategory && e.category !== selectedCategory) {
        return false;
      }

      // Member filter (either paid by or participating in split)
      if (selectedMember) {
        const isPayer = e.paidById === selectedMember;
        const isParticipant = e.splits?.some((s) => s.memberId === selectedMember);
        if (!isPayer && !isParticipant) return false;
      }

      return true;
    }).sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'amount') {
        comparison = (a.amount || 0) - (b.amount || 0);
      } else {
        comparison = new Date(a.date) - new Date(b.date);
        if (comparison === 0) {
          comparison = new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
        }
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [expenses, search, selectedCategory, selectedMember, sortBy, sortOrder]);

  const handleExportCsv = () => {
    if (!filteredExpenses.length) return;
    const rows = filteredExpenses.map((e) => ({
      ExpenseID: e._id || e.id,
      Description: e.description,
      Category: e.category,
      Amount: e.amount,
      Currency: currency,
      PaidBy: e.paidByName,
      Date: e.date,
      SplitType: e.splitType,
      ParticipantsCount: e.splits?.length || 0,
      Notes: e.notes || '',
    }));
    exportToCsv(`SplitMate_Expenses_${new Date().toISOString().slice(0, 10)}`, rows);
  };

  const toggleSort = (type) => {
    if (sortBy === type) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(type);
      setSortOrder('desc');
    }
  };

  return (
    <div className="space-y-4">
      {/* Controls Bar: Search, Category, Member, Export */}
      <div className="bg-[#0A0E17] p-4 rounded-2xl border border-white/[0.08] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search description, payer, notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#0D1320] border border-white/[0.1] rounded-xl text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#1E6EF3] transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 bg-[#0D1320] border border-white/[0.1] rounded-xl text-xs sm:text-sm text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
          >
            <option value="">All Categories</option>
            <option value="Food">Food</option>
            <option value="Hotel">Hotel</option>
            <option value="Transport">Transport</option>
            <option value="Fuel">Fuel</option>
            <option value="Groceries">Groceries</option>
            <option value="Shopping">Shopping</option>
            <option value="Entertainment">Entertainment</option>
            <option value="Other">Other</option>
          </select>

          {/* Member Dropdown */}
          <select
            value={selectedMember}
            onChange={(e) => setSelectedMember(e.target.value)}
            className="px-3 py-2 bg-[#0D1320] border border-white/[0.1] rounded-xl text-xs sm:text-sm text-slate-200 font-medium focus:outline-none focus:ring-2 focus:ring-[#1E6EF3]"
          >
            <option value="">All Members</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          {/* Export CSV Button */}
          <Button
            variant="outline"
            size="sm"
            icon={Download}
            onClick={handleExportCsv}
            disabled={filteredExpenses.length === 0}
            className="text-xs whitespace-nowrap"
            title="Export filtered expenses to CSV"
          >
            Export CSV
          </Button>
        </div>
      </div>

      {/* Table & Mobile Cards */}
      <div className="bg-[#0A0E17] rounded-2xl border border-white/[0.08] overflow-hidden">
        {filteredExpenses.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.06] text-slate-400 flex items-center justify-center mx-auto mb-3">
              <Info className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">No expenses found</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              {search || selectedCategory || selectedMember
                ? 'Try adjusting your search query or clear filters to view expenses.'
                : 'No expenses have been recorded yet. Click "Add Expense" to get started!'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-[#0D1320] border-b border-white/[0.08] text-xs font-bold text-slate-400 uppercase tracking-wider select-none">
                    <th className="py-3.5 px-4">Expense ID</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th
                      className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                      onClick={() => toggleSort('amount')}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Amount</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4">Paid By</th>
                    <th className="py-3.5 px-4">Split Among</th>
                    <th
                      className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors"
                      onClick={() => toggleSort('date')}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>Date</span>
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredExpenses.map((exp) => (
                    <tr
                      key={exp._id || exp.id}
                      className="hover:bg-white/[0.03] transition-colors group"
                    >
                      {/* ID */}
                      <td className="py-3.5 px-4 font-mono text-xs text-slate-500">
                        {(exp._id || exp.id).slice(0, 10)}
                      </td>

                      {/* Description & Notes */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-semibold text-white truncate">
                          {exp.description}
                        </div>
                        {exp.notes && (
                          <div className="text-xs text-slate-400 truncate mt-0.5">
                            {exp.notes}
                          </div>
                        )}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4">
                        <CategoryBadge category={exp.category} />
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-[#1E6EF3] text-sm">
                          {formatCurrency(exp.amount, currency, currencySymbol)}
                        </span>
                      </td>

                      {/* Paid By */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <Avatar
                            name={exp.paidByName}
                            color="#1E6EF3"
                            size="xs"
                          />
                          <span className="font-medium text-slate-200 text-xs">
                            {exp.paidByName}
                          </span>
                        </div>
                      </td>

                      {/* Split Among */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-slate-200 bg-white/[0.08] px-2 py-0.5 rounded-md">
                            {exp.splits?.length || 0} members
                          </span>
                          <span className="text-[11px] text-slate-400 capitalize">
                            ({exp.splitType})
                          </span>
                        </div>
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-xs text-slate-400 whitespace-nowrap">
                        {formatDate(exp.date)}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEditExpense(exp)}
                            className="p-1.5 text-slate-400 hover:text-[#1E6EF3] hover:bg-[#1E6EF3]/15 rounded-lg transition-colors"
                            title="Edit expense"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDeleteExpense(exp)}
                            className="p-1.5 text-slate-400 hover:text-white hover:bg-white/[0.08] rounded-lg transition-colors"
                            title="Delete expense"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="md:hidden divide-y divide-white/[0.06]">
              {filteredExpenses.map((exp) => (
                <div key={exp._id || exp.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-white text-sm">
                        {exp.description}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <CategoryBadge category={exp.category} />
                        <span className="text-xs text-slate-400">
                          {formatDate(exp.date)}
                        </span>
                      </div>
                    </div>
                    <span className="font-extrabold text-[#1E6EF3] text-base">
                      {formatCurrency(exp.amount, currency, currencySymbol)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-white/[0.06]">
                    <span className="text-slate-400">
                      Paid by <strong className="text-slate-200">{exp.paidByName}</strong>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditExpense(exp)}
                        className="p-1.5 text-slate-400 hover:text-[#1E6EF3] rounded-lg"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteExpense(exp)}
                        className="p-1.5 text-slate-400 hover:text-white rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Table Footer */}
            <div className="px-5 py-3 bg-[#0D1320] border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400">
              <span>
                Showing <strong className="text-white">{filteredExpenses.length}</strong> of{' '}
                <strong className="text-white">{expenses.length}</strong> expenses
              </span>
              <span>
                Total Filtered:{' '}
                <strong className="text-[#1E6EF3]">
                  {formatCurrency(
                    filteredExpenses.reduce((acc, e) => acc + (e.amount || 0), 0),
                    currency,
                    currencySymbol
                  )}
                </strong>
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
