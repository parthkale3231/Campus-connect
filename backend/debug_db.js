const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Company = require('./models/Company');

// Load env vars
dotenv.config();

const debugDB = async () => {
    try {
        const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tpo_portal';
        console.log('------------------------------------------------');
        console.log('DEBUG DB SCRIPT');
        console.log('URI:', uri);
        console.log('------------------------------------------------');

        await mongoose.connect(uri);
        console.log('Connected to MongoDB');

        const userCount = await User.countDocuments();
        const activeUserCount = await User.countDocuments({ accountStatus: 'Active' });
        const companyCount = await Company.countDocuments();
        const activeCompanyCount = await Company.countDocuments({ accountStatus: 'Active' });

        console.log('Total Users:', userCount);
        console.log('Active Users:', activeUserCount);
        console.log('Total Companies:', companyCount);
        console.log('Active Companies:', activeCompanyCount);

        const users = await User.find().limit(2);
        console.log('First 2 Users:', JSON.stringify(users, null, 2));

        console.log('------------------------------------------------');

    } catch (error) {
        console.error('Debug Error:', error);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
};

debugDB();
