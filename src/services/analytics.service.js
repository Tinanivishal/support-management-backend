const Ticket = require('../models/Ticket.model');
const Activity = require('../models/Activity.model');
const User = require('../models/User.model');
const { startOfDay, subDays, format, differenceInHours } = require('date-fns');

class AnalyticsService {
  async getStats() {
    const totalTickets = await Ticket.countDocuments();
    const openTickets = await Ticket.countDocuments({ status: 'Open' });
    const workingTickets = await Ticket.countDocuments({ status: 'Working' });
    const doneTickets = await Ticket.countDocuments({ status: 'Done' });

    // Priority distribution
    const priorityDistribution = await Ticket.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    // Status distribution
    const statusDistribution = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Average resolution time
    const resolvedTickets = await Ticket.find({ 
      status: 'Done',
      solution: { $ne: '' }
    });

    let totalResolutionTime = 0;
    resolvedTickets.forEach(ticket => {
      const resolutionTime = differenceInHours(ticket.updatedAt, ticket.createdAt);
      totalResolutionTime += resolutionTime;
    });

    const averageResolutionTime = resolvedTickets.length > 0 
      ? Math.round(totalResolutionTime / resolvedTickets.length) 
      : 0;

    const resolutionRate = totalTickets > 0 
      ? Math.round((doneTickets / totalTickets) * 100) 
      : 0;

    // Workload distribution
    const workloadDistribution = await Ticket.aggregate([
      { $match: { assignedTo: { $ne: null } } },
      { $group: { _id: '$assignedTo', count: { $sum: 1 } } },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $project: { name: { $arrayElemAt: ['$user.name', 0] }, count: 1 } }
    ]);

    return {
      totalTickets,
      openTickets,
      workingTickets,
      doneTickets,
      priorityDistribution: this.formatDistribution(priorityDistribution, ['Low', 'Medium', 'High', 'Critical']),
      statusDistribution: this.formatDistribution(statusDistribution, ['Open', 'Working', 'Done']),
      averageResolutionTime,
      resolutionRate,
      workloadDistribution
    };
  }

  async getTrends(days = 30) {
    const dates = [];
    const created = [];
    const resolved = [];

    for (let i = days; i >= 0; i--) {
      const date = startOfDay(subDays(new Date(), i));
      const dateStr = format(date, 'yyyy-MM-dd');
      dates.push(dateStr);

      const nextDate = startOfDay(subDays(new Date(), i - 1));
      
      const createdCount = await Ticket.countDocuments({
        createdAt: { $gte: date, $lt: nextDate }
      });
      created.push(createdCount);

      const resolvedCount = await Ticket.countDocuments({
        status: 'Done',
        updatedAt: { $gte: date, $lt: nextDate }
      });
      resolved.push(resolvedCount);
    }

    return { dates, created, resolved };
  }

  formatDistribution(distribution, allValues) {
    const result = {};
    allValues.forEach(value => {
      result[value] = 0;
    });
    distribution.forEach(item => {
      result[item._id] = item.count;
    });
    return result;
  }

  async getPerformanceMetrics() {
    const tickets = await Ticket.find({ status: 'Done' });
    
    let fastestResolution = Infinity;
    let slowestResolution = 0;
    
    tickets.forEach(ticket => {
      const resolutionTime = differenceInHours(ticket.updatedAt, ticket.createdAt);
      if (resolutionTime < fastestResolution) fastestResolution = resolutionTime;
      if (resolutionTime > slowestResolution) slowestResolution = resolutionTime;
    });

    // Busiest day
    const dailyActivity = await Activity.aggregate([
      { $group: { 
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 }
      }},
      { $sort: { count: -1 } },
      { $limit: 1 }
    ]);

    return {
      fastestResolution: fastestResolution === Infinity ? 0 : fastestResolution,
      slowestResolution,
      busiestDay: dailyActivity[0]?._id || 'N/A'
    };
  }
}

module.exports = new AnalyticsService();