const mongoose = require('mongoose');

const DaySchema = new mongoose.Schema({
  dayNumber: Number,
  activities: [String]
}, { _id: false });

const TripSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  destination: String,
  days: Number,
  budgetType: String,
  interests: [String],
  itinerary: [DaySchema],
  estimatedBudget: Object,
  hotels: [
    {
      name: String,
      level: String
    }
  ]
  ,
  // Sharing: public link id and explicit shared users
  publicId: { type: String, index: true },
  sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Trip', TripSchema);
