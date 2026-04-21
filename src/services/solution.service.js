const Solution = require('../models/Solution.model');

class SolutionService {
  async getAllSolutions() {
    const solutions = await Solution.find()
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    return solutions;
  }

  async searchSolutions(query) {
    const solutions = await Solution.find(
      { $text: { $search: query } },
      { score: { $meta: 'textScore' } }
    )
    .populate('createdBy', 'name email')
    .sort({ score: { $meta: 'textScore' } });
    
    return solutions;
  }

  async createSolution(solutionData) {
    const solution = new Solution(solutionData);
    await solution.save();
    return solution;
  }

  async incrementViews(id) {
    const solution = await Solution.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    );
    return solution;
  }

  async rateSolution(id, helpful) {
    const increment = helpful ? { helpful: 1 } : { notHelpful: 1 };
    const solution = await Solution.findByIdAndUpdate(
      id,
      { $inc: increment },
      { new: true }
    );
    return solution;
  }
}

module.exports = new SolutionService();