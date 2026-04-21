const solutionService = require('../services/solution.service');

class SolutionController {
  async getAllSolutions(req, res, next) {
    try {
      const solutions = await solutionService.getAllSolutions();
      res.status(200).json({
        success: true,
        count: solutions.length,
        data: solutions
      });
    } catch (error) {
      next(error);
    }
  }

  async searchSolutions(req, res, next) {
    try {
      const { q } = req.query;
      const solutions = await solutionService.searchSolutions(q);
      res.status(200).json({
        success: true,
        count: solutions.length,
        data: solutions
      });
    } catch (error) {
      next(error);
    }
  }

  async createSolution(req, res, next) {
    try {
      const solutionData = {
        ...req.body,
        createdBy: req.user._id
      };
      const solution = await solutionService.createSolution(solutionData);
      res.status(201).json({
        success: true,
        data: solution
      });
    } catch (error) {
      next(error);
    }
  }

  async incrementViews(req, res, next) {
    try {
      const solution = await solutionService.incrementViews(req.params.id);
      res.status(200).json({
        success: true,
        data: solution
      });
    } catch (error) {
      next(error);
    }
  }

  async rateSolution(req, res, next) {
    try {
      const { helpful } = req.body;
      const solution = await solutionService.rateSolution(req.params.id, helpful);
      res.status(200).json({
        success: true,
        data: solution
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new SolutionController();