const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  getSiteSettings,
  updateSiteSettings,
  getActivityLogs,
  getInventoryTransactions,
  adjustInventory,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/banners', getBanners);
router.post('/banners', createBanner);
router.put('/banners/:id', updateBanner);
router.delete('/banners/:id', deleteBanner);
router.get('/settings', getSiteSettings);
router.put('/settings', updateSiteSettings);
router.get('/activity-logs', getActivityLogs);
router.get('/inventory/transactions', getInventoryTransactions);
router.post('/inventory/adjust', adjustInventory);

module.exports = router;
