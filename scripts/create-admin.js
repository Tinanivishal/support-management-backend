const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../src/models/User.model');
const bcrypt = require('bcryptjs');

dotenv.config();

async function createAdminUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@company.com' });
    if (existingAdmin) {
      console.log('Admin user already exists');
      await mongoose.disconnect();
      return;
    }

    // Create admin user
    const adminUser = new User({
      name: 'System Administrator',
      email: 'admin@company.com',
      password: 'admin123456',
      role: 'admin',
      preferences: {
        emailNotifications: true,
        slackNotifications: false,
        teamsNotifications: false,
        dailyDigest: true,
        language: 'en'
      },
      isActive: true
    });

    await adminUser.save();
    console.log('Admin user created successfully');
    console.log('Email: admin@company.com');
    console.log('Password: admin123456');
    console.log('Role: admin');

    // Create a sample agent user
    const existingAgent = await User.findOne({ email: 'agent@company.com' });
    if (!existingAgent) {
      const agentUser = new User({
        name: 'Support Agent',
        email: 'agent@company.com',
        password: 'agent123456',
        role: 'agent',
        preferences: {
          emailNotifications: true,
          slackNotifications: false,
          teamsNotifications: false,
          dailyDigest: true,
          language: 'en'
        },
        isActive: true
      });

      await agentUser.save();
      console.log('Sample agent user created successfully');
      console.log('Email: agent@company.com');
      console.log('Password: agent123456');
      console.log('Role: agent');
    }

  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
  }
}

createAdminUser();
