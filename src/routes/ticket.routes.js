const express = require('express');
const { body, param } = require('express-validator');
const ticketController = require('../controllers/ticket.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/', ticketController.getAllTickets);
router.get('/my', ticketController.getMyTickets);
router.get('/:id', ticketController.getTicketById);
router.post('/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').notEmpty().withMessage('Description is required'),
    body('creatorName').notEmpty().withMessage('Creator name is required'),
    body('freshdeskUrl').isURL().withMessage('Valid Freshdesk URL is required')
  ],
  validate,
  ticketController.createTicket
);
router.put('/:id', ticketController.updateTicket);
router.delete('/:id', authorize('admin'), ticketController.deleteTicket);
router.post('/:id/assign', ticketController.assignTicket);
router.post('/:id/comments', ticketController.addComment);
router.get('/:id/activities', ticketController.getActivityLog);

module.exports = router;