const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();

const jobController = require('../controllers/jobController');
const applicationController = require('../controllers/applicationController');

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
    phase: 'Phase 2 - Full CRUD, Pagination, Filtering, Sorting & Validation',
    database: states[dbState] || 'unknown',
    timestamp: new Date().toISOString()
  });
});

// Jobs Routes (Public Read with Pagination, Filtering, and Sorting)
router.get('/jobs', jobController.getJobs);
router.get('/jobs/:id', jobController.getJobById);

// Applications Routes (Full Persistent CRUD + Validation)
router.get('/applications', applicationController.getAllApplications);
router.get('/applications/:id', applicationController.getApplicationById);
router.post('/applications', applicationController.createApplication);
router.put('/applications/:id', applicationController.updateApplication);
router.delete('/applications/:id', applicationController.deleteApplication);

module.exports = router;