/******************************************************************************
* ITE5315 - Final Project (Phase 3 & 4 - Vercel Ready)
* I declare that this assignment is my own work in accordance with Humber
* Academic Policy. No part of this assignment has been copied manually or
* electronically from any other source, including websites, or distributed
* to other students.
*
* I understand that I may use Generative AI for learning, debugging, and
* brainstorming, but the submitted work must be customized to my selected
* dataset and I must be able to explain the code and design decisions.
*
* Name: JOSE JAVIER SANTANA VERA  Student ID: N01753766  Date: DEC/10/26
******************************************************************************/

require('dotenv').config();
const express = require('express');
const path = require('path');
const connectDB = require('./src/config/db');
const apiRoutes = require('./src/routes/api');
const routes = require('./routes');

const app = express();
const PORT = process.env.PORT || 5500;

// Configure EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Built-in Middleware (Must run before routes)
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Custom Logger Middleware
function requestLogger(req, res, next) {
  const time = new Date().toLocaleString();
  console.log(`[${time}] ${req.method} ${req.url}`);
  next();
}
app.use(requestLogger);

// Formatting for JSON responses
app.set('json spaces', 2);

// Ensure MongoDB Atlas is connected before handling /api/* requests (serverless-safe)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection error:', error.message);
    res.status(503).json({
      success: false,
      error: 'Database service unavailable. Please verify MONGO_URI and Atlas Network Access.'
    });
  }
});

// Mount MongoDB Atlas REST API routes
app.use('/api', apiRoutes);

// Mount existing Assignment 2 web routes
app.use('/', routes);

// 404 Handler for unmatched /api/* endpoints
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    error: `API endpoint '${req.method} ${req.originalUrl}' not found.`
  });
});

// Centralized Error-Handling Middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: 'Invalid JSON syntax in request body.'
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      error: `Invalid identifier format for field '${err.path}'.`
    });
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Database validation failed',
      errors: messages
    });
  }

  res.status(err.statusCode || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// Run local HTTP listener only when executed directly (not when imported by Vercel)
if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Startup DB connection failed:', err.message);
      process.exit(1);
    });
}

module.exports = app;