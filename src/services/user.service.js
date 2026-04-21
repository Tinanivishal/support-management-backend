const User = require('../models/User.model');
const bcrypt = require('bcryptjs');

class UserService {
  async getAllUsers() {
    const users = await User.find().select('-password');
    return users;
  }

  async getUserById(id) {
    const user = await User.findById(id).select('-password');
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async updateProfile(userId, updateData) {
    const allowedUpdates = ['name', 'email', 'avatar'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (updateData[field]) updates[field] = updateData[field];
    });

    const user = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async updatePreferences(userId, preferences) {
    const user = await User.findByIdAndUpdate(
      userId,
      { preferences },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  }

  async createUser(userData) {
    // Check if user already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    // Create user
    const user = new User({
      name: userData.name,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'agent',
      avatar: userData.avatar || '',
      preferences: userData.preferences || {
        emailNotifications: true,
        slackNotifications: false,
        teamsNotifications: false,
        dailyDigest: true,
        language: 'en'
      }
    });

    await user.save();
    
    // Remove password from response
    const userObject = user.toObject();
    delete userObject.password;
    
    return userObject;
  }

  async deleteUser(userId) {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async updateUserRole(userId, role) {
    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async toggleUserStatus(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    
    user.isActive = !user.isActive;
    await user.save();
    
    const userObject = user.toObject();
    delete userObject.password;
    
    return userObject;
  }
}

module.exports = new UserService();