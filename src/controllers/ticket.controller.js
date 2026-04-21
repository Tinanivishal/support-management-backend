const ticketService = require('../services/ticket.service');

class TicketController {
  async getAllTickets(req, res, next) {
    try {
      const filters = req.query;
      const tickets = await ticketService.getAllTickets(filters);
      res.status(200).json({
        success: true,
        count: tickets.length,
        data: tickets
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyTickets(req, res, next) {
    try {
      const tickets = await ticketService.getMyTickets(req.user._id);
      res.status(200).json({
        success: true,
        count: tickets.length,
        data: tickets
      });
    } catch (error) {
      next(error);
    }
  }

  async getTicketById(req, res, next) {
    try {
      const ticket = await ticketService.getTicketById(req.params.id);
      res.status(200).json({
        success: true,
        data: ticket
      });
    } catch (error) {
      next(error);
    }
  }

  async createTicket(req, res, next) {
    try {
      const ticket = await ticketService.createTicket(req.body, req.user._id);
      res.status(201).json({
        success: true,
        data: ticket
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTicket(req, res, next) {
    try {
      const ticket = await ticketService.updateTicket(req.params.id, req.body, req.user._id);
      res.status(200).json({
        success: true,
        data: ticket
      });
    } catch (error) {
      next(error);
    }
  }

  async assignTicket(req, res, next) {
    try {
      const { userId } = req.body;
      const ticket = await ticketService.assignTicket(req.params.id, userId, req.user._id);
      res.status(200).json({
        success: true,
        data: ticket
      });
    } catch (error) {
      next(error);
    }
  }

  async addComment(req, res, next) {
    try {
      const { comment } = req.body;
      const ticket = await ticketService.addComment(req.params.id, comment, req.user._id);
      res.status(200).json({
        success: true,
        data: ticket
      });
    } catch (error) {
      next(error);
    }
  }

  async getActivityLog(req, res, next) {
    try {
      const activities = await ticketService.getActivityLog(req.params.id);
      res.status(200).json({
        success: true,
        data: activities
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTicket(req, res, next) {
    try {
      await ticketService.deleteTicket(req.params.id);
      res.status(200).json({
        success: true,
        message: 'Ticket deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TicketController();