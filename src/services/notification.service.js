const User = require('../models/User.model');

class NotificationService {
  async sendAssignmentNotification(ticket) {
    if (!ticket.assignedTo) return;

    const assignee = await User.findById(ticket.assignedTo);
    if (!assignee) return;

    // Here you would integrate with actual notification services
    // For now, we'll just log and return
    
    const notification = {
      type: 'ticket_assigned',
      title: 'New Ticket Assigned',
      message: `Ticket "${ticket.title}" has been assigned to you`,
      ticketId: ticket._id,
      timestamp: new Date()
    };

    // In production, you would send:
    // - Email notification
    // - Socket.io event
    // - Slack message
    // - Teams message
    
    console.log(`Notification sent to ${assignee.email}:`, notification);
    
    return notification;
  }

  async sendStatusUpdateNotification(ticket, oldStatus, newStatus) {
    if (!ticket.assignedTo) return;

    const assignee = await User.findById(ticket.assignedTo);
    if (!assignee) return;

    const notification = {
      type: 'ticket_update',
      title: 'Ticket Status Updated',
      message: `Ticket "${ticket.title}" status changed from ${oldStatus} to ${newStatus}`,
      ticketId: ticket._id,
      timestamp: new Date()
    };

    console.log(`Status update notification sent to ${assignee.email}:`, notification);
    
    return notification;
  }
}

module.exports = new NotificationService();