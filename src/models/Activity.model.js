const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  ticket: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  type: {
    type: String,
    enum: ['creation', 'assignment', 'edit', 'status_change', 'comment', 'resolution'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Index for faster queries
activitySchema.index({ ticket: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);