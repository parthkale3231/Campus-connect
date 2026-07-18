const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Company = require('./models/Company');

// Load env vars
dotenv.config();

const seedCompany = async () => {
    try {
        console.log('Connecting to MongoDB...');
        // Use the connection string from your .env or a default local one if missing
        // Typically MONGODB_URI
        const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tpo_portal'; // Default fallback

        await mongoose.connect(mongoURI);
        console.log('Connected to MongoDB');

        const email = 'demo@company.com';
        const password = 'password123';

        // Check if exists
        let company = await Company.findOne({ email });

        if (company) {
            console.log('Test company already exists.');
            // Update password just in case
            company.password = password;
            await company.save();
            console.log(`Password reset to: ${password}`);
        } else {
            console.log('Creating new test company...');
            company = await Company.create({
                email,
                password,
                companyName: 'TechCorp Solutions',
                industry: 'Information Technology',
                companyDescription: 'Leading provider of AI solutions.',
                yearOfEstablishment: 2010,
                headOfficeLocation: 'Bangalore, India',
                websiteURL: 'https://techcorp.example.com',
                contactPerson: {
                    name: 'John Doe',
                    email: 'john@techcorp.com',
                    phone: '9876543210'
                },
                companySize: 'Medium',
                companyType: 'Product',
                accountStatus: 'Active',
                isVerified: true
            });
            console.log('Test company created successfully.');
        }

        console.log('-----------------------------------');
        console.log('Login Credentials:');
        console.log('Email: ' + email);
        console.log('Password: ' + password);
        console.log('-----------------------------------');

    } catch (error) {
        console.error('Error seeding company:', error);
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
};

seedCompany();
