const express = require('express');
const solutionController = require('../controllers/solution.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.get('/', solutionController.getAllSolutions);
router.get('/search', solutionController.searchSolutions);
router.post('/', solutionController.createSolution);
router.post('/:id/view', solutionController.incrementViews);
router.post('/:id/rate', solutionController.rateSolution);

module.exports = router;