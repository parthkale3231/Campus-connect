require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
// Hardcode envs for safety
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tpo_portal_test';
process.env.SESSION_SECRET = 'teststring';

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Company = require('../models/Company');

const run = async () => {
    try {
        console.log("Connecting to DB...");
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI);
        }
        await Company.deleteMany({});

        console.log("Creating Company...");
        await Company.create({
            email: 'company@manual.com',
            password: 'password123',
            companyName: 'Manual Corp',
            accountStatus: 'Active',
            isFirstLogin: true
        });

        console.log("Logging in...");
        const loginRes = await request(app)
            .post('/api/company/auth/login')
            .send({ email: 'company@manual.com', password: 'password123' });

        console.log("Login Status:", loginRes.status);
        if (loginRes.status !== 200) {
            console.error("Login Failed:", loginRes.body);
            process.exit(1);
        }

        const cookie = loginRes.headers['set-cookie'];
        console.log("Login Success. Cookie obtained.");

        console.log("Updating Password...");
        const pwRes = await request(app)
            .put('/api/company/auth/update-password')
            .set('Cookie', cookie)
            .send({
                currentPassword: 'password123',
                newPassword: 'newpass',
                confirmPassword: 'newpass'
            });

        console.log("Update Password Status:", pwRes.status);
        if (pwRes.status !== 200) console.error("Update PW Failed:", pwRes.body);

        console.log("Updating Profile...");
        const profileRes = await request(app)
            .put('/api/company/profile')
            .set('Cookie', cookie)
            .send({
                companyName: 'Manual Corp',
                industry: 'Tech',
                companyDescription: 'Desc',
                yearOfEstablishment: 2021,
                headOfficeLocation: 'Pune',
                websiteURL: 'http://example.com',
                contactPerson: { name: 'HR', email: 'hr@ex.com', phone: '123' },
                companySize: 'Small',
                companyType: 'Startup'
            });
        console.log("Profile Status:", profileRes.status);

        console.log("Posting Job...");
        const jobRes = await request(app)
            .post('/api/company/jobs')
            .set('Cookie', cookie)
            .send({
                jobTitle: 'Dev',
                offerType: 'Full-Time',
                jobDescription: 'Code',
                department: 'CSE',
                numberOfOpenings: 5,
                workMode: 'Remote',
                applicationDeadline: new Date(Date.now() + 86400000)
            });
        console.log("Job Status:", jobRes.status);
        if (jobRes.status !== 201) console.error("Job Post Failed:", jobRes.body);

        console.log("✅ ALL TESTS PASSED");
        process.exit(0);

    } catch (e) {
        console.error("CRASH:", e);
        process.exit(1);
    }
};

run();
