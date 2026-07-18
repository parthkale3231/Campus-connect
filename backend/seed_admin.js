const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const dotenv = require('dotenv');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const adminExists = await Admin.findOne({ username: 'admin' });

        if (adminExists) {
            console.log('Admin already exists');
        } else {
            const newAdmin = new Admin({
                username: 'admin',
                password: 'admin123', // Will be hashed by pre-save hook
                role: 'admin'
            });
            await newAdmin.save();
            console.log('Default Admin created: admin / admin123');
        }

        await mongoose.connection.close();
        console.log('Database connection closed');
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
