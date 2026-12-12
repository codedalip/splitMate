import express from 'express';
import {
  createGroup,
  getGroups,
  getGroupById,
  updateGroup,
  deleteGroup,
  addMember,
  removeMember,
  clearGroupData,
} from '../controllers/groupController.js';
import {
  createExpense,
  getExpenses,
} from '../controllers/expenseController.js';
import {
  getSettlements,
  createSettlement,
} from '../controllers/settlementController.js';
import { getGroupReports } from '../controllers/reportController.js';
import { calculateGroupBalances } from '../services/balanceEngine.js';
import { dataStore } from '../services/dataStore.js';

const router = express.Router();

// Group CRUD
router.route('/')
  .post(createGroup)
  .get(getGroups);

router.route('/:id')
  .get(getGroupById)
  .put(updateGroup)
  .delete(deleteGroup);

// Clear Group Expenses & Settlements
router.delete('/:id/clear', clearGroupData);

// Members
router.post('/:id/members', addMember);
router.delete('/:id/members/:memberId', removeMember);

// Group Expenses
router.route('/:id/expenses')
  .post(createExpense)
  .get(getExpenses);

// Group Balances (Specific endpoint matching Section 16)
router.get('/:id/balances', async (req, res) => {
  try {
    const { id } = req.params;
    const group = await dataStore.getGroupById(id);
    if (!group) return res.status(404).json({ error: 'Group not found' });
    const expenses = await dataStore.getExpenses(id);
    const settlements = await dataStore.getSettlements(id);
    const data = calculateGroupBalances(group.members || [], expenses, settlements);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to calculate balances' });
  }
});

// Group Settlements
router.route('/:id/settlements')
  .get(getSettlements)
  .post(createSettlement);

// Group Reports
router.get('/:id/reports', getGroupReports);

export default router;
