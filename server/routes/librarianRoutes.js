const express = require('express');
const router = express.Router();
const { getLibrarianDashboard } = require('../controllers/librarianController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('librarian', 'admin'));
router.get('/dashboard', getLibrarianDashboard);

module.exports = router;
