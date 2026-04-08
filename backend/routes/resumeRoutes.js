// ============================================================
// Resume Routes — CRUD for resumes
// ============================================================
const express = require('express');
const router = express.Router();
const {
  createResume,
  getAllResumes,
  getResume,
  updateResume,
  deleteResume,
} = require('../controllers/resumeController');
const { protect } = require('../middleware/authMiddleware');

// All routes are protected
router.post('/create', protect, createResume);
router.get('/all', protect, getAllResumes);
router.get('/:id', protect, getResume);
router.put('/update/:id', protect, updateResume);
router.delete('/delete/:id', protect, deleteResume);

module.exports = router;
