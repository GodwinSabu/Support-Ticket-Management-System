import Ticket from '../models/Ticket.js';
import mongoose from 'mongoose';

// @desc    Create a new ticket
// @route   POST /api/tickets
// @access  Private (User)
export const createTicket = async (req, res, next) => {
  try {
    const { title, description, category, priority } = req.body;

    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority: priority || 'Medium',
      status: 'Open',
      createdBy: req.user._id,
      assignedTo: 'Unassigned',
    });

    const populatedTicket = await Ticket.findById(ticket._id).populate(
      'createdBy',
      'fullName email'
    );

    res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: populatedTicket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged-in user's tickets
// @route   GET /api/tickets/my-tickets
// @access  Private (User)
export const getMyTickets = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    const filter = { createdBy: req.user._id };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tickets = await Ticket.find(filter)
      .populate('createdBy', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tickets.length,
      data: tickets,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single ticket
// @route   GET /api/tickets/:id
// @access  Private
export const getTicket = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket ID',
      });
    }

    const ticket = await Ticket.findById(req.params.id).populate(
      'createdBy',
      'fullName email'
    );

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Users can only view their own tickets; admins can view all
    if (
      req.user.role !== 'admin' &&
      ticket.createdBy._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this ticket',
      });
    }

    res.status(200).json({
      success: true,
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update ticket (user can only edit open tickets they own)
// @route   PATCH /api/tickets/:id
// @access  Private (User)
export const updateTicket = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket ID',
      });
    }

    let ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    // Only owner can update
    if (ticket.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this ticket',
      });
    }

    // Users can only edit Open tickets
    if (ticket.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'Only Open tickets can be edited by users',
      });
    }

    const { title, description, category, priority } = req.body;

    if (title) ticket.title = title;
    if (description) ticket.description = description;
    if (category) ticket.category = category;
    if (priority) ticket.priority = priority;

    await ticket.save();

    ticket = await Ticket.findById(ticket._id).populate('createdBy', 'fullName email');

    res.status(200).json({
      success: true,
      message: 'Ticket updated successfully',
      data: ticket,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete ticket (user can only delete open tickets they own)
// @route   DELETE /api/tickets/:id
// @access  Private (User)
export const deleteTicket = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket ID',
      });
    }

    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    if (ticket.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ticket',
      });
    }

    if (ticket.status !== 'Open') {
      return res.status(400).json({
        success: false,
        message: 'Only Open tickets can be deleted by users',
      });
    }

    await ticket.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Ticket deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};