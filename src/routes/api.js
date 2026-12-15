const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const jobController = require('../controllers/jobController');
const applicationController = require('../controllers/applicationController');
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// GET /api/health - Verify API and MongoDB Atlas status
router.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  res.status(dbState === 1 ? 200 : 503).json({
    success: dbState === 1,
    service: 'AI Jobs Explorer API',
    phase: 'Phase 3 - Authentication & Ownership Security',
    database: states[dbState] || 'unknown',
    timestamp: new Date().toISOString()
  });
});

// These are my auth routes (Public register/login + Protected /me)
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', protect, authController.getMe);

// These are my jobs routes (Public Read with Pagination, Filtering, and Sorting)
router.get('/jobs', jobController.getJobs);
router.get('/jobs/:id'  , jobController.getJobById);

// These are my applications routes (Protected with JWT + Owner Authorization)
router.get('/applications', protect, applicationController.getAllApplications);
router.get('/applications/:id', protect, applicationController.getApplicationById);
router.post('/applications', protect, applicationController.createApplication);
router.put('/applications/:id', protect, applicationController.updateApplication);
router.delete('/applications/:id', protect, applicationController.deleteApplication);

module.exports = router;