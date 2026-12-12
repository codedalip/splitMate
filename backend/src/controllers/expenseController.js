import { v4 as uuidv4 } from 'uuid';
import { dataStore } from '../services/dataStore.js';
import {
  toPaise,
  toRupeesNumber,
  splitEqually,
  splitUnequally,
  splitByPercentage,
} from '../services/balanceEngine.js';

const VALID_CATEGORIES = [
  'Food',
  'Hotel',
  'Transport',
  'Shopping',
  'Entertainment',
  'Fuel',
  'Groceries',
  'Other',
];

export const createExpense = async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const {
      description,
      amount,
      category,
      paidById,
      date,
      notes,
      splitType = 'equal',
      splits = [],
      participants = [], // Array of member IDs or objects for equal split
    } = req.body;

    // Validate Group
    const group = await dataStore.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    // Validate Description
    if (!description || !description.trim()) {
      return res.status(400).json({ error: 'Expense description is required' });
    }

    // Validate Amount
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number greater than 0' });
    }
    const amountPaise = toPaise(parsedAmount);

    // Validate Category
    const normalizedCategory = VALID_CATEGORIES.includes(category) ? category : 'Other';

    // Validate Payer
    const payer = group.members.find((m) => m.id === paidById);
    if (!payer) {
      return res.status(400).json({ error: 'The paying member must belong to this group' });
    }

    // Validate and Calculate Splits
    let calculatedSplits = [];

    if (splitType === 'equal') {
      const selectedMembers = group.members.filter((m) => {
        if (Array.isArray(participants) && participants.length > 0) {
          return participants.includes(m.id) || participants.some((p) => (p.id || p) === m.id);
        }
        return true; // Default to all members
      });

      if (selectedMembers.length === 0) {
        return res.status(400).json({ error: 'At least one participant must be selected for the split' });
      }

      calculatedSplits = splitEqually(amountPaise, selectedMembers);
    } else if (splitType === 'unequal') {
      if (!Array.isArray(splits) || splits.length === 0) {
        return res.status(400).json({ error: 'Unequal splits must specify participant amounts' });
      }

      // Populate member names
      const splitsWithNames = splits.map((s) => {
        const mem = group.members.find((m) => m.id === s.memberId);
        return {
          memberId: s.memberId,
          memberName: mem ? mem.name : s.memberName || 'Unknown',
          amount: parseFloat(s.amount) || 0,
        };
      });

      calculatedSplits = splitUnequally(amountPaise, splitsWithNames);
    } else if (splitType === 'percentage') {
      if (!Array.isArray(splits) || splits.length === 0) {
        return res.status(400).json({ error: 'Percentage splits must specify participant percentages' });
      }

      const splitsWithNames = splits.map((s) => {
        const mem = group.members.find((m) => m.id === s.memberId);
        return {
          memberId: s.memberId,
          memberName: mem ? mem.name : s.memberName || 'Unknown',
          percentage: parseFloat(s.percentage) || 0,
        };
      });

      calculatedSplits = splitByPercentage(amountPaise, splitsWithNames);
    } else {
      return res.status(400).json({ error: `Invalid splitType '${splitType}'. Must be 'equal', 'unequal', or 'percentage'.` });
    }

    const expenseId = `exp_${uuidv4().slice(0, 8)}`;
    const newExpense = await dataStore.createExpense({
      _id: expenseId,
      id: expenseId,
      groupId,
      description: description.trim(),
      amount: toRupeesNumber(amountPaise),
      amountPaise,
      category: normalizedCategory,
      paidById: payer.id,
      paidByName: payer.name,
      date: date || new Date().toISOString().split('T')[0],
      notes: (notes || '').trim(),
      splitType,
      splits: calculatedSplits,
    });

    res.status(201).json({ success: true, data: newExpense });
  } catch (err) {
    console.error('Error in createExpense:', err);
    res.status(400).json({ error: err.message || 'Failed to create expense' });
  }
};

export const getExpenses = async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const { search, category, memberId, startDate, endDate, sortBy = 'date', sortOrder = 'desc' } = req.query;

    let expenses = await dataStore.getExpenses(groupId, { category, memberId });

    // Client/Query search filter
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      expenses = expenses.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.paidByName.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          (e.notes && e.notes.toLowerCase().includes(q))
      );
    }

    // Date range filter
    if (startDate) {
      expenses = expenses.filter((e) => e.date >= startDate);
    }
    if (endDate) {
      expenses = expenses.filter((e) => e.date <= endDate);
    }

    // Sorting
    expenses.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'amount') {
        comparison = (a.amountPaise || 0) - (b.amountPaise || 0);
      } else if (sortBy === 'description') {
        comparison = a.description.localeCompare(b.description);
      } else {
        // default by date
        comparison = new Date(a.date) - new Date(b.date);
        if (comparison === 0) {
          comparison = new Date(a.createdAt) - new Date(b.createdAt);
        }
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (err) {
    console.error('Error in getExpenses:', err);
    res.status(500).json({ error: 'Failed to fetch expenses' });
  }
};

export const getAllExpensesGlobal = async (req, res) => {
  try {
    const expenses = await dataStore.getAllExpenses();
    res.json({ success: true, count: expenses.length, data: expenses });
  } catch (err) {
    console.error('Error in getAllExpensesGlobal:', err);
    res.status(500).json({ error: 'Failed to fetch all expenses' });
  }
};

export const getExpenseById = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const expense = await dataStore.getExpenseById(expenseId);
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ success: true, data: expense });
  } catch (err) {
    console.error('Error in getExpenseById:', err);
    res.status(500).json({ error: 'Failed to fetch expense' });
  }
};

export const updateExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const existing = await dataStore.getExpenseById(expenseId);
    if (!existing) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    const group = await dataStore.getGroupById(existing.groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group associated with expense not found' });
    }

    const {
      description,
      amount,
      category,
      paidById,
      date,
      notes,
      splitType = existing.splitType,
      splits = existing.splits,
      participants = [],
    } = req.body;

    const parsedAmount = amount !== undefined ? parseFloat(amount) : existing.amount;
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be greater than 0' });
    }
    const amountPaise = toPaise(parsedAmount);

    const payerId = paidById || existing.paidById;
    const payer = group.members.find((m) => m.id === payerId);
    if (!payer) {
      return res.status(400).json({ error: 'The paying member must belong to this group' });
    }

    let calculatedSplits = [];
    if (splitType === 'equal') {
      const selectedMembers = group.members.filter((m) => {
        if (Array.isArray(participants) && participants.length > 0) {
          return participants.includes(m.id) || participants.some((p) => (p.id || p) === m.id);
        }
        // If not provided in update, retain existing split member IDs
        return existing.splits.some((s) => s.memberId === m.id);
      });

      if (selectedMembers.length === 0) {
        return res.status(400).json({ error: 'At least one participant must be selected' });
      }

      calculatedSplits = splitEqually(amountPaise, selectedMembers);
    } else if (splitType === 'unequal') {
      const splitsWithNames = splits.map((s) => {
        const mem = group.members.find((m) => m.id === s.memberId);
        return {
          memberId: s.memberId,
          memberName: mem ? mem.name : s.memberName || 'Unknown',
          amount: parseFloat(s.amount) || 0,
        };
      });
      calculatedSplits = splitUnequally(amountPaise, splitsWithNames);
    } else if (splitType === 'percentage') {
      const splitsWithNames = splits.map((s) => {
        const mem = group.members.find((m) => m.id === s.memberId);
        return {
          memberId: s.memberId,
          memberName: mem ? mem.name : s.memberName || 'Unknown',
          percentage: parseFloat(s.percentage) || 0,
        };
      });
      calculatedSplits = splitByPercentage(amountPaise, splitsWithNames);
    }

    const updated = await dataStore.updateExpense(expenseId, {
      description: (description || existing.description).trim(),
      amount: toRupeesNumber(amountPaise),
      amountPaise,
      category: VALID_CATEGORIES.includes(category) ? category : existing.category,
      paidById: payer.id,
      paidByName: payer.name,
      date: date || existing.date,
      notes: notes !== undefined ? notes.trim() : existing.notes,
      splitType,
      splits: calculatedSplits,
    });

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Error in updateExpense:', err);
    res.status(400).json({ error: err.message || 'Failed to update expense' });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { expenseId } = req.params;
    const deleted = await dataStore.deleteExpense(expenseId);
    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found' });
    }
    res.json({ success: true, message: 'Expense deleted successfully', data: deleted });
  } catch (err) {
    console.error('Error in deleteExpense:', err);
    res.status(500).json({ error: 'Failed to delete expense' });
  }
};
