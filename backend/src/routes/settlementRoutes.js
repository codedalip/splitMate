import express from 'express';
import {
  updateSettlementStatus,
  deleteSettlement,
} from '../controllers/settlementController.js';

const router = express.Router();

router.route('/:settlementId')
  .patch(updateSettlementStatus)
  .delete(deleteSettlement);

export default router;
