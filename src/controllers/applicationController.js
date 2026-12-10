const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');

const ALLOWED_STATUSES = ['saved', 'applied', 'interviewing', 'offer', 'rejected'];

// GET /api/applications - List only the logged-in user's saved applications
exports.getAllApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ ownerId: req.user.userId }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/:id - Get a single saved application (owner only)
exports.getApplicationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid application ID format: '${id}'.`
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        error: `Application '${id}' not found.`
      });
    }

    // Ownership check: return 403 Forbidden if owned by a different user
    if (!application.ownerId || application.ownerId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: You do not have permission to view this application.'
      });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/applications - Create a new saved job application owned by req.user.userId
exports.createApplication = async (req, res, next) => {
  try {
    const { jobId, status, notes } = req.body;
    const errors = [];

    if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
      errors.push('jobId is required and must be a non-empty string.');
    }

    if (status !== undefined && (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status))) {
      errors.push(`status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }

    if (notes !== undefined && typeof notes !== 'string') {
      errors.push('notes must be a string.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const jobExists = await Job.findOne({ job_id: jobId.trim() });
    if (!jobExists) {
      return res.status(404).json({
        success: false,
        error: `Referenced jobId '${jobId.trim()}' does not exist in the jobs collection.`
      });
    }

    // Attach ownerId strictly from the verified JWT (never trust client body)
    const newApplication = await Application.create({
      jobId: jobId.trim(),
      status: status || 'saved',
      notes: notes ? notes.trim() : '',
      ownerId: req.user.userId
    });

    res.status(201).json({
      success: true,
      message: 'Job application saved to MongoDB Atlas.',
      data: newApplication
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/applications/:id - Update status and/or notes (owner only)
exports.updateApplication = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid application ID format: '${id}'.`
      });
    }

    const errors = [];
    if (status === undefined && notes === undefined) {
      errors.push('Provide at least one field to update: status or notes.');
    }

    if (status !== undefined && (typeof status !== 'string' || !ALLOWED_STATUSES.includes(status))) {
      errors.push(`status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }

    if (notes !== undefined && typeof notes !== 'string') {
      errors.push('notes must be a string.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        error: `Application '${id}' not found.`
      });
    }

    // Ownership check: return 403 Forbidden if owned by a different user
    if (!application.ownerId || application.ownerId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: You can only update your own applications.'
      });
    }

    if (status !== undefined) application.status = status;
    if (notes !== undefined) application.notes = notes.trim();

    const updatedApplication = await application.save();

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      data: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/applications/:id - Delete a saved application (owner only)
exports.deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid application ID format: '${id}'.`
      });
    }

    const application = await Application.findById(id);
    if (!application) {
      return res.status(404).json({
        success: false,
        error: `Application '${id}' not found.`
      });
    }

    // Ownership check: return 403 Forbidden if owned by a different user
    if (!application.ownerId || application.ownerId.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        error: 'Forbidden: You can only delete your own applications.'
      });
    }

    await application.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
      data: application
    });
  } catch (error) {
    next(error);
  }
};