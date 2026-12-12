import { v4 as uuidv4 } from 'uuid';
import { dataStore } from '../services/dataStore.js';
import { calculateGroupBalances, toPaise, toRupeesNumber } from '../services/balanceEngine.js';
import { simplifyDebts } from '../services/debtSimplifier.js';

export const getSettlements = async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const group = await dataStore.getGroupById(groupId);

    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const expenses = await dataStore.getExpenses(groupId);
    const recordedSettlements = await dataStore.getSettlements(groupId);

    // Calculate current net balances factoring in already settled payments
    const balanceData = calculateGroupBalances(group.members || [], expenses, recordedSettlements);

    // Run greedy simplification on outstanding balances
    const suggestedTransactions = simplifyDebts(balanceData.balances);

    res.json({
      success: true,
      data: {
        balances: balanceData.balances,
        suggestedTransactions,
        settlementHistory: recordedSettlements,
        isFullySettled: suggestedTransactions.length === 0,
      },
    });
  } catch (err) {
    console.error('Error in getSettlements:', err);
    res.status(500).json({ error: 'Failed to fetch settlements' });
  }
};

export const createSettlement = async (req, res) => {
  try {
    const { id: groupId } = req.params;
    const { fromMemberId, toMemberId, amount, date, notes, status = 'settled' } = req.body;

    const group = await dataStore.getGroupById(groupId);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }

    const fromMember = group.members.find((m) => m.id === fromMemberId);
    const toMember = group.members.find((m) => m.id === toMemberId);

    if (!fromMember || !toMember) {
      return res.status(400).json({ error: 'Both paying and receiving members must belong to this group' });
    }

    if (fromMemberId === toMemberId) {
      return res.status(400).json({ error: 'Paying and receiving members cannot be the same person' });
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({ error: 'Settlement amount must be greater than 0' });
    }
    const amountPaise = toPaise(parsedAmount);

    const settlementId = `set_${uuidv4().slice(0, 8)}`;
    const newSettlement = await dataStore.createSettlement({
      _id: settlementId,
      id: settlementId,
      groupId,
      fromMemberId,
      fromMemberName: fromMember.name,
      toMemberId,
      toMemberName: toMember.name,
      amount: toRupeesNumber(amountPaise),
      amountPaise,
      date: date || new Date().toISOString().split('T')[0],
      status,
      settledAt: status === 'settled' ? new Date().toISOString() : null,
      notes: (notes || '').trim(),
    });

    res.status(201).json({ success: true, data: newSettlement });
  } catch (err) {
    console.error('Error in createSettlement:', err);
    res.status(500).json({ error: err.message || 'Failed to record settlement' });
  }
};

export const updateSettlementStatus = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const { status, notes } = req.body;

    const updateFields = {};
    if (status) {
      updateFields.status = status;
      updateFields.settledAt = status === 'settled' ? new Date().toISOString() : null;
    }
    if (notes !== undefined) {
      updateFields.notes = notes.trim();
    }

    const updated = await dataStore.updateSettlement(settlementId, updateFields);
    if (!updated) {
      return res.status(404).json({ error: 'Settlement not found' });
    }

    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Error in updateSettlementStatus:', err);
    res.status(500).json({ error: 'Failed to update settlement' });
  }
};

export const deleteSettlement = async (req, res) => {
  try {
    const { settlementId } = req.params;
    const deleted = await dataStore.deleteSettlement(settlementId);
    if (!deleted) {
      return res.status(404).json({ error: 'Settlement not found' });
    }
    res.json({ success: true, message: 'Settlement deleted successfully', data: deleted });
  } catch (err) {
    console.error('Error in deleteSettlement:', err);
    res.status(500).json({ error: 'Failed to delete settlement' });
  }
};
