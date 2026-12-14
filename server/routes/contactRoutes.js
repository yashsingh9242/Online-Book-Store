const express = require('express');
const router = express.Router();
const {
  submitContactMessage,
  getContactMessages,
  replyContactMessage,
  subscribeNewsletter,
  getPublicSiteData,
} = require('../controllers/contactController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.get('/site-data', getPublicSiteData);
router.post('/', submitContactMessage);
router.post('/newsletter', subscribeNewsletter);
router.get('/', protect, authorizeRoles('admin'), getContactMessages);
router.put('/:id/reply', protect, authorizeRoles('admin'), replyContactMessage);

module.exports = router;
