const mongoose = require('mongoose');
const Job = require('../models/Job');

const ALLOWED_SORT_FIELDS = [
  'annual_salary_usd',
  'job_title',
  'job_category',
  'experience_level',
  'posting_date',
  'createdAt'
];

// Helper to escape special regex characters like (, ), and +
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/jobs - List jobs with combined filtering, sorting, and pagination
exports.getJobs = async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '10',
      job_category,
      experience_level,
      search,
      sort = 'job_id'
    } = req.query;

    // 1. Validate pagination numbers
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    if (Number.isNaN(pageNum) || pageNum < 1) {
      return res.status(400).json({
        success: false,
        error: "Query parameter 'page' must be a positive integer (>= 1)."
      });
    }

    if (Number.isNaN(limitNum) || limitNum < 1 || limitNum > 50) {
      return res.status(400).json({
        success: false,
        error: "Query parameter 'limit' must be an integer between 1 and 50."
      });
    }

    // 2. Validate sort field (supports leading '-' for descending)
    const sortField = sort.startsWith('-') ? sort.slice(1) : sort;
    if (sort !== 'job_id' && !ALLOWED_SORT_FIELDS.includes(sortField)) {
      return res.status(400).json({
        success: false,
        error: `Invalid sort field '${sortField}'. Allowed fields: ${ALLOWED_SORT_FIELDS.join(', ')}.`
      });
    }

    // 3. Build combined MongoDB filter object
    const filter = {};

    if (job_category) {
      filter.job_category = { $regex: new RegExp(`^${escapeRegex(job_category.trim())}$`, 'i') };
    }

    if (experience_level) {
      filter.experience_level = { $regex: new RegExp(`^${escapeRegex(experience_level.trim())}$`, 'i') };
    }

    if (search && search.trim() !== '') {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [
        { job_title: regex },
        { required_skills: regex }
      ];
    }

    // 4. Execute count + paginated/sorted query
    const skip = (pageNum - 1) * limitNum;

    const [totalRecords, jobs] = await Promise.all([
      Job.countDocuments(filter),
      Job.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
    ]);

    const totalPages = Math.ceil(totalRecords / limitNum) || 1;

    res.status(200).json({
      success: true,
      pagination: {
        totalRecords,
        totalPages,
        currentPage: pageNum,
        limit: limitNum,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      },
      filtersApplied: {
        job_category: job_category || null,
        experience_level: experience_level || null,
        search: search || null,
        sort
      },
      count: jobs.length,
      data: jobs
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id - Get a single job by job_id (e.g. AIJOB0001) or MongoDB _id
exports.getJobById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { job_id: id }] }
      : { job_id: id };

    const job = await Job.findOne(query);

    if (!job) {
      return res.status(404).json({
        success: false,
        error: `Job '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: job
    });
  } catch (error) {
    next(error);
  }
};