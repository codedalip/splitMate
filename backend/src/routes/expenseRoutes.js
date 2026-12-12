import express from 'express';
import {
  getAllExpensesGlobal,
  getExpenseById,
  updateExpense,
  deleteExpense,
} from '../controllers/expenseController.js';

const router = express.Router();

router.get('/', getAllExpensesGlobal);

router.route('/:expenseId')
  .get(getExpenseById)
  .put(updateExpense)
  .delete(deleteExpense);

export default router;
