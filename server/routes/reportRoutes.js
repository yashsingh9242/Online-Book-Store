const express = require('express');
const router = express.Router();
const { getReportsSummary } = require('../controllers/reportController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('admin'));
router.get('/summary', getReportsSummary);

module.exports = router;
