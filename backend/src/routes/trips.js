const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const auth = require('../utils/auth');
const Trip = require('../models/Trip');
const User = require('../models/User');
const { generateItinerary, regenerateDay } = require('../utils/llm');

// Create trip (generates itinerary, budget, hotels via LLM stub)
router.post('/', auth, async (req, res) => {
  try {
    const { destination, days, budgetType, interests } = req.body;
    const llmResult = generateItinerary({ destination, days, budgetType, interests });
    const trip = new Trip({
      user: req.userId,
      destination,
      days,
      budgetType,
      interests,
      itinerary: llmResult.itinerary,
      estimatedBudget: llmResult.estimatedBudget,
      hotels: llmResult.hotels
    });
    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get user's trips
router.get('/', auth, async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(trips);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Get single trip (must belong to user)
router.get('/:id', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    // allow owner or explicitly shared users
    if (trip.user.toString() !== req.userId && !(trip.sharedWith || []).some(u => u.toString() === req.userId)) {
      return res.status(403).json({ msg: 'Forbidden' });
    }
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Update basic trip fields
router.put('/:id', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    if (trip.user.toString() !== req.userId) return res.status(403).json({ msg: 'Forbidden' });
    const updatable = ['destination', 'days', 'budgetType', 'interests'];
    updatable.forEach(k => {
      if (k in req.body) trip[k] = req.body[k];
    });
    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Delete trip
router.delete('/:id', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    if (trip.user.toString() !== req.userId) return res.status(403).json({ msg: 'Forbidden' });
    await trip.remove();
    res.json({ msg: 'Trip deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Add activity to a day (body: dayNumber, activity)
router.post('/:id/activity', auth, async (req, res) => {
  try {
    const { dayNumber, activity } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    if (trip.user.toString() !== req.userId) return res.status(403).json({ msg: 'Forbidden' });
    const day = trip.itinerary.find(d => d.dayNumber === dayNumber);
    if (!day) return res.status(400).json({ msg: 'Day not found' });
    day.activities.push(activity);
    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Remove activity (body: dayNumber, activityIndex)
router.delete('/:id/activity', auth, async (req, res) => {
  try {
    const { dayNumber, activityIndex } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    if (trip.user.toString() !== req.userId) return res.status(403).json({ msg: 'Forbidden' });
    const day = trip.itinerary.find(d => d.dayNumber === dayNumber);
    if (!day) return res.status(400).json({ msg: 'Day not found' });
    if (activityIndex < 0 || activityIndex >= day.activities.length) return res.status(400).json({ msg: 'Invalid activity index' });
    day.activities.splice(activityIndex, 1);
    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Regenerate a specific day using LLM stub (body: dayNumber)
router.post('/:id/regenerate', auth, async (req, res) => {
  try {
    const { dayNumber } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    if (trip.user.toString() !== req.userId) return res.status(403).json({ msg: 'Forbidden' });
    const newDay = regenerateDay({ destination: trip.destination, dayNumber, budgetType: trip.budgetType, interests: trip.interests });
    const idx = trip.itinerary.findIndex(d => d.dayNumber === dayNumber);
    if (idx === -1) return res.status(400).json({ msg: 'Day not found' });
    trip.itinerary[idx] = newDay;
    await trip.save();
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;

// Public read-only access via publicId
router.get('/public/:publicId', async (req, res) => {
  try {
    const trip = await Trip.findOne({ publicId: req.params.publicId }).select('-sharedWith');
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    res.json(trip);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});

// Create a share link (owner only) or invite user by email
router.post('/:id/share', auth, async (req, res) => {
  try {
    const { type, email } = req.body; // type: 'public' or 'user'
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).json({ msg: 'Trip not found' });
    if (trip.user.toString() !== req.userId) return res.status(403).json({ msg: 'Forbidden' });

    if (type === 'public') {
      if (!trip.publicId) trip.publicId = crypto.randomBytes(10).toString('hex');
      await trip.save();
      return res.json({ publicLink: `${process.env.PUBLIC_URL || ''}/api/trips/public/${trip.publicId}` });
    }

    if (type === 'user') {
      if (!email) return res.status(400).json({ msg: 'Email required' });
      const user = await User.findOne({ email });
      if (!user) return res.status(404).json({ msg: 'User not found' });
      if (trip.sharedWith.map(String).includes(user._id.toString())) return res.status(400).json({ msg: 'Already shared' });
      trip.sharedWith.push(user._id);
      await trip.save();
      return res.json({ msg: 'User added to shared list' });
    }

    res.status(400).json({ msg: 'Invalid share type' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Server error' });
  }
});
