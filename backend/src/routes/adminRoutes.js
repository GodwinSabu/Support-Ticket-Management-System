import express from 'express';
import {
  getDashboardStats,
  getAllTickets,
  getAllUsers,
  updateTicketStatus,
  updateTicketPriority,
  assignTicket,
  deleteTicketAdmin,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/tickets', getAllTickets);
router.get('/users', getAllUsers);
router.patch('/tickets/:id/status', updateTicketStatus);
router.patch('/tickets/:id/priority', updateTicketPriority);
router.patch('/tickets/:id/assign', assignTicket);
router.delete('/tickets/:id', deleteTicketAdmin);

export default router;