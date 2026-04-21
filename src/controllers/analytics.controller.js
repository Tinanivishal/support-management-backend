const analyticsService = require('../services/analytics.service');
const ExcelJS = require('exceljs');
const Ticket = require('../models/Ticket.model');

class AnalyticsController {
  async getStats(req, res, next) {
    try {
      const stats = await analyticsService.getStats();
      const metrics = await analyticsService.getPerformanceMetrics();
      res.status(200).json({
        success: true,
        data: { ...stats, ...metrics }
      });
    } catch (error) {
      next(error);
    }
  }

  async getTrends(req, res, next) {
    try {
      const days = req.query.days || 30;
      const trends = await analyticsService.getTrends(days);
      res.status(200).json({
        success: true,
        data: trends
      });
    } catch (error) {
      next(error);
    }
  }

  async exportToCSV(req, res, next) {
    try {
      const tickets = await Ticket.find()
        .populate('assignedTo', 'name')
        .populate('createdBy', 'name');
      
      let csv = 'ID,Title,Creator,Status,Priority,Assigned To,Created Date,Due Date\n';
      
      tickets.forEach(ticket => {
        csv += `${ticket._id},${ticket.title},${ticket.creatorName},${ticket.status},${ticket.priority},${ticket.assignedTo?.name || 'Unassigned'},${ticket.createdAt},${ticket.dueDate || 'N/A'}\n`;
      });
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=tickets_export.csv');
      res.status(200).send(csv);
    } catch (error) {
      next(error);
    }
  }

  async exportToExcel(req, res, next) {
    try {
      const tickets = await Ticket.find()
        .populate('assignedTo', 'name')
        .populate('createdBy', 'name');
      
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Tickets');
      
      worksheet.columns = [
        { header: 'ID', key: 'id', width: 30 },
        { header: 'Title', key: 'title', width: 40 },
        { header: 'Creator', key: 'creator', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Priority', key: 'priority', width: 15 },
        { header: 'Assigned To', key: 'assignedTo', width: 20 },
        { header: 'Created Date', key: 'createdAt', width: 20 },
        { header: 'Due Date', key: 'dueDate', width: 20 }
      ];
      
      tickets.forEach(ticket => {
        worksheet.addRow({
          id: ticket._id,
          title: ticket.title,
          creator: ticket.creatorName,
          status: ticket.status,
          priority: ticket.priority,
          assignedTo: ticket.assignedTo?.name || 'Unassigned',
          createdAt: ticket.createdAt,
          dueDate: ticket.dueDate || 'N/A'
        });
      });
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=tickets_export.xlsx');
      
      await workbook.xlsx.write(res);
      res.end();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AnalyticsController();