const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// @route   POST /api/grievances
// @desc    Submit a new grievance
router.post('/', async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please provide all fields' });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      student: req.user._id,
    });

    res.status(201).json(grievance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/grievances/search?title=xyz
// @desc    Search grievances by title (must be before /:id)
router.get('/search', async (req, res) => {
  try {
    const { title } = req.query;
    const grievances = await Grievance.find({
      student: req.user._id,
      title: { $regex: title || '', $options: 'i' },
    }).sort({ createdAt: -1 });

    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/grievances
// @desc    Get all grievances for logged-in student
router.get('/', async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(grievances);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/grievances/:id
// @desc    Get a single grievance by ID
router.get('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    res.json(grievance);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/grievances/:id
// @desc    Update a grievance
router.put('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    const { title, description, category, status } = req.body;
    if (title) grievance.title = title;
    if (description) grievance.description = description;
    if (category) grievance.category = category;
    if (status) grievance.status = status;

    const updated = await grievance.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   DELETE /api/grievances/:id
// @desc    Delete a grievance
router.delete('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      student: req.user._id,
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    await grievance.deleteOne();
    res.json({ message: 'Grievance deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
