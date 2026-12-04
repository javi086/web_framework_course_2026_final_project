const mongoose = require('mongoose');
const Application = require('../models/Application');
const Job = require('../models/Job');

const ALLOWED_STATUSES = ['saved', 'applied', 'interviewing', 'offer', 'rejected'];

// GET /api/applications - List all saved applications
exports.getAllApplications = async (req, res, next) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/:id - Get a single saved application by MongoDB _id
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

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/applications - Create a new saved job application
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

    const newApplication = await Application.create({
      jobId: jobId.trim(),
      status: status || 'saved',
      notes: notes ? notes.trim() : ''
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

// PUT /api/applications/:id - Update status and/or notes of a saved application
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

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (notes !== undefined) updates.notes = notes.trim();

    const updatedApplication = await Application.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedApplication) {
      return res.status(404).json({
        success: false,
        error: `Application '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully.',
      data: updatedApplication
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/applications/:id - Delete a saved application
exports.deleteApplication = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid application ID format: '${id}'.`
      });
    }

    const deletedApplication = await Application.findByIdAndDelete(id);

    if (!deletedApplication) {
      return res.status(404).json({
        success: false,
        error: `Application '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully.',
      data: deletedApplication
    });
  } catch (error) {
    next(error);
  }
};