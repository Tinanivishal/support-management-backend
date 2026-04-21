const generateRandomId = () => {
  return Math.random().toString(36).substring(2, 15);
};

const formatDate = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

module.exports = {
  generateRandomId,
  formatDate,
  sanitizeInput
};