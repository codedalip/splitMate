import React, { useState, useEffect } from 'react';
import { ExpenseTable } from '../components/expenses/ExpenseTable';
import { api } from '../services/api';
import { toast } from 'sonner';

export const AllExpensesPage = ({ groups = [], onOpenEditExpense, onDeleteExpense }) => {
  const [allExpenses, setAllExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const res = await api.getAllExpenses();
      setAllExpenses(res.data || []);
    } catch (err) {
      toast.error('Failed to load all expenses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // Collect unique members across all groups for filter dropdown
  const allMembers = React.useMemo(() => {
    const map = {};
    groups.forEach((g) => {
      g.members?.forEach((m) => {
        if (!map[m.id]) map[m.id] = m;
      });
    });
    return Object.values(map);
  }, [groups]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
          All Logged Expenses
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Master transaction ledger across all your trips and roommate groups
        </p>
      </div>

      <ExpenseTable
        expenses={allExpenses}
        members={allMembers}
        currency="INR"
        currencySymbol="₹"
        onEditExpense={onOpenEditExpense}
        onDeleteExpense={async (exp) => {
          await onDeleteExpense(exp);
          fetchExpenses();
        }}
      />
    </div>
  );
};
