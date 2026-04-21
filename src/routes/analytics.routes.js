const express = require('express');
const analyticsController = require('../controllers/analytics.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/stats', analyticsController.getStats);
router.get('/trends', analyticsController.getTrends);
router.get('/export/csv', analyticsController.exportToCSV);
router.get('/export/xlsx', analyticsController.exportToExcel);

module.exports = router;