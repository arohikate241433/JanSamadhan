const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
  grievanceId: {
    type: String,
    unique: true,
    sparse: true
  },
  title: String,
  description: String,
  category: String,
  urgency: String,
  area: String,
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      index: '2dsphere'
    }
  },
  status: {
    type: String,
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  collection: 'grievances',
  strict: false
});

module.exports = mongoose.model('Grievance', grievanceSchema);