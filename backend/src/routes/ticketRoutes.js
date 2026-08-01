import express from 'express';
import { body } from 'express-validator';
import {
  createTicket,
  getMyTickets,
  getTicket,
  updateTicket,
  deleteTicket,
} from '../controllers/ticketController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

export const CATEGORIES = [
  'Technical Issue',
  'Payment Issue',
  'Account Issue',
  'Product Enquiry',
  'General Support',
  'Other',
];

const PRIORITIES = ['Low', 'Medium', 'High'];

const titleRule = () =>
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters');

const descriptionRule = () =>
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters');

const categoryRule = () =>
  body('category').isIn(CATEGORIES).withMessage('Invalid category');

const priorityRule = () =>
  body('priority').isIn(PRIORITIES).withMessage('Invalid priority');

// Creating a ticket requires the full payload.
const createValidation = [
  titleRule(),
  descriptionRule(),
  categoryRule(),
  priorityRule().optional(),
];

// PATCH is a partial update, so each field is validated only when it is sent.
const updateValidation = [
  titleRule().optional(),
  descriptionRule().optional(),
  categoryRule().optional(),
  priorityRule().optional(),
];

router.use(protect);

router.post('/', createValidation, validate, createTicket);
router.get('/my-tickets', getMyTickets);
router.get('/:id', getTicket);
router.patch('/:id', updateValidation, validate, updateTicket);
router.delete('/:id', deleteTicket);

export default router;