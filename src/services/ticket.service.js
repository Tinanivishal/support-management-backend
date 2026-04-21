const Ticket = require('../models/Ticket.model');
const Activity = require('../models/Activity.model');
const User = require('../models/User.model');
const Solution = require('../models/Solution.model');
const notificationService = require('./notification.service');
const constants = require('../config/constants');

class TicketService {
  async getAllTickets(filters = {}) {
    const query = {};
    
    if (filters.status) query.status = filters.status;
    if (filters.priority) query.priority = filters.priority;
    if (filters.assignee) query.assignedTo = filters.assignee;
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
        { creatorName: { $regex: filters.search, $options: 'i' } }
      ];
    }

    const tickets = await Ticket.find(query)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('comments.user', 'name email')
      .sort({ createdAt: -1 });

    return tickets;
  }

  async getTicketById(id) {
    const ticket = await Ticket.findById(id)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .populate('comments.user', 'name email');

    if (!ticket) {
      throw new Error('Ticket not found');
    }

    return ticket;
  }

  async getMyTickets(userId) {
    const tickets = await Ticket.find({ assignedTo: userId })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    return tickets;
  }

  async createTicket(ticketData, userId) {
    const ticket = new Ticket({
      ...ticketData,
      createdBy: userId,
      status: ticketData.assignedTo ? 'Open' : 'Open'
    });

    await ticket.save();

    // Create activity log
    await Activity.create({
      ticket: ticket._id,
      user: userId,
      type: constants.ACTIVITY_TYPES.CREATION,
      message: `Ticket "${ticket.title}" was created`
    });

    // Send notification if assigned
    if (ticketData.assignedTo) {
      await notificationService.sendAssignmentNotification(ticket);
    }

    return ticket;
  }

  async updateTicket(id, updateData, userId) {
    const ticket = await Ticket.findById(id);
    if (!ticket) {
      throw new Error('Ticket not found');
    }

    const oldStatus = ticket.status;
    const oldAssignee = ticket.assignedTo;

    Object.assign(ticket, updateData);
    await ticket.save();

    // Create activity log for status change
    if (oldStatus !== updateData.status) {
      await Activity.create({
        ticket: ticket._id,
        user: userId,
        type: constants.ACTIVITY_TYPES.STATUS_CHANGE,
        message: `Status changed from ${oldStatus} to ${updateData.status}`
      });

      // If marked as Done with solution, add to solution library
      if (updateData.status === 'Done' && updateData.solution) {
        await Solution.create({
          title: ticket.title,
          description: ticket.description,
          solution: updateData.solution,
          category: ticket.category,
          tags: [ticket.category],
          ticketId: ticket._id,
          createdBy: userId
        });
      }
    }

    // Create activity log for assignment
    if (oldAssignee !== updateData.assignedTo && updateData.assignedTo) {
      const assignee = await User.findById(updateData.assignedTo);
      await Activity.create({
        ticket: ticket._id,
        user: userId,
        type: constants.ACTIVITY_TYPES.ASSIGNMENT,
        message: `Ticket assigned to ${assignee.name}`
      });
      
      await notificationService.sendAssignmentNotification(ticket);
    }

    // Create activity log for general edit
    if (Object.keys(updateData).length > 0) {
      await Activity.create({
        ticket: ticket._id,
        user: userId,
        type: constants.ACTIVITY_TYPES.EDIT,
        message: `Ticket was updated`
      });
    }

    return ticket;
  }

  async assignTicket(id, assignToId, userId) {
    const ticket = await Ticket.findById(id);
    if (!ticket) {
      throw new Error('Ticket not found');
    }

    const assignee = await User.findById(assignToId);
    if (!assignee) {
      throw new Error('User not found');
    }

    ticket.assignedTo = assignToId;
    await ticket.save();

    await Activity.create({
      ticket: ticket._id,
      user: userId,
      type: constants.ACTIVITY_TYPES.ASSIGNMENT,
      message: `Ticket assigned to ${assignee.name}`
    });

    await notificationService.sendAssignmentNotification(ticket);

    return ticket;
  }

  async addComment(id, commentText, userId) {
    const ticket = await Ticket.findById(id);
    if (!ticket) {
      throw new Error('Ticket not found');
    }

    const user = await User.findById(userId);
    ticket.comments.push({
      user: userId,
      text: commentText
    });

    await ticket.save();

    await Activity.create({
      ticket: ticket._id,
      user: userId,
      type: constants.ACTIVITY_TYPES.COMMENT,
      message: `${user.name} added a comment`
    });

    return ticket;
  }

  async getActivityLog(ticketId) {
    const activities = await Activity.find({ ticket: ticketId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    return activities;
  }

  async deleteTicket(id) {
    const ticket = await Ticket.findByIdAndDelete(id);
    if (!ticket) {
      throw new Error('Ticket not found');
    }
    
    await Activity.deleteMany({ ticket: id });
    return ticket;
  }
}

module.exports = new TicketService();