const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const auth = require('../middleware/auth');

// All routes require authentication
router.use(auth);

// Get all teachers
router.get('/', teacherController.getAllTeachers);

// Get teacher by ID
router.get('/:id', teacherController.getTeacherById);

// Get teacher by user ID
router.get('/user/:userId', teacherController.getTeacherByUserId);

// Create new teacher
router.post('/', teacherController.createTeacher);

// Update teacher
router.put('/:id', teacherController.updateTeacher);

// Delete teacher
router.delete('/:id', teacherController.deleteTeacher);

// Upload document for teacher
router.post('/:id/documents', teacherController.uploadDocument);

module.exports = router;
