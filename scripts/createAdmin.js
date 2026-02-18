const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import User model
const User = require('../src/models/User');

// MongoDB connection
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/inventory_sales_db';

const createAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGO_URI);
    console.log('✓ Connected to MongoDB');

    // Admin details
    const adminData = {
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'Admin@123',
      role: 'admin'
    };

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      console.log('\n⚠️  Admin user already exists!');
      console.log('Email:', adminData.email);
      console.log('\nIf you forgot the password, you can:');
      console.log('1. Delete this user from MongoDB');
      console.log('2. Run this script again');
      console.log('\nOr login with existing credentials.');
      await mongoose.connection.close();
      process.exit(0);
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminData.password, salt);

    // Create admin user
    const admin = await User.create({
      name: adminData.name,
      email: adminData.email,
      password: hashedPassword,
      role: adminData.role
    });

    console.log('\n✓ Admin user created successfully!\n');
    console.log('='.repeat(50));
    console.log('Admin Credentials:');
    console.log('='.repeat(50));
    console.log('Email:    ', adminData.email);
    console.log('Password: ', adminData.password);
    console.log('Role:     ', adminData.role);
    console.log('='.repeat(50));
    console.log('\n⚠️  IMPORTANT: Change this password after first login!\n');
    console.log('You can now:');
    console.log('1. Start the server: npm start or npm run dev');
    console.log('2. Login using POST /api/auth/login');
    console.log('3. Get your token and use it for other requests\n');

    // Close connection
    await mongoose.connection.close();
    console.log('✓ Database connection closed');
    process.exit(0);

  } catch (error) {
    console.error('\n✗ Error creating admin user:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run the script
createAdmin();
