const request = require('supertest');
const app = require('../../app');
const dbHelper = require('../db-helper');
const Company = require('../../models/Company');
const User = require('../../models/User');
const JobOffer = require('../../models/JobOffer');

beforeAll(async () => await dbHelper.connect());
afterEach(async () => await dbHelper.clearDatabase());
afterAll(async () => await dbHelper.closeDatabase());

describe('Full Application Lifecycle', () => {
    let companySession;
    let studentSession;
    let jobId;

    beforeEach(async () => {
        // Setup Company
        const company = await Company.create({
            email: 'company@test.com',
            password: 'password',
            companyName: 'Test Corp',
            accountStatus: 'Active',
            profileCompleted: true, // Bypass profile check for this test
            isFirstLogin: false
        });

        const cLogin = await request(app)
            .post('/api/company/auth/login')
            .send({ email: 'company@test.com', password: 'password' });
        companySession = cLogin.headers['set-cookie'];

        // Create Job
        const jobRes = await request(app)
            .post('/api/company/jobs')
            .set('Cookie', companySession)
            .send({
                jobTitle: 'Software Engineer',
                offerType: 'Full-Time',
                jobDescription: 'Dev role',
                department: 'CSE',
                numberOfOpenings: 5,
                workMode: 'Remote',
                applicationDeadline: new Date(Date.now() + 86400000), // Tomorrow
                eligibilityCriteria: { allowedBranches: ['CSE'] }
            });
        jobId = jobRes.body.data.job._id;

        // Setup Student
        await User.create({
            fullName: 'Student',
            email: 'student@pict.edu',
            password: 'password',
            rollNumber: '123',
            department: 'CSE',
            year: 'BE',
            accountStatus: 'Active'
        });

        const sLogin = await request(app)
            .post('/api/user/auth/login')
            .send({ email: 'student@pict.edu', password: 'password' });
        studentSession = sLogin.headers['set-cookie'];
    });

    it('should verify full application flow', async () => {
        // 1. Student Applies
        const applyRes = await request(app)
            .post('/api/user/applications')
            .set('Cookie', studentSession)
            .send({ jobOfferId: jobId });

        expect(applyRes.statusCode).toBe(201);
        const appId = applyRes.body.data.application._id;

        // 2. Company Shortlists
        const shortlistRes = await request(app)
            .put(`/api/company/applications/${appId}/status`)
            .set('Cookie', companySession)
            .send({ status: 'Shortlisted' });
        expect(shortlistRes.statusCode).toBe(200);

        // 3. Company Schedules Interview
        const interviewRes = await request(app)
            .put(`/api/company/applications/${appId}/schedule-interview`)
            .set('Cookie', companySession)
            .send({
                scheduledDate: new Date(),
                scheduledTime: '10:00 AM',
                mode: 'Online'
            });
        expect(interviewRes.statusCode).toBe(200);

        // 4. Student Checks Status
        const statusRes = await request(app)
            .get(`/api/user/applications/${appId}`)
            .set('Cookie', studentSession);
        expect(statusRes.body.data.application.status).toBe('Interview Scheduled');
    });
});
