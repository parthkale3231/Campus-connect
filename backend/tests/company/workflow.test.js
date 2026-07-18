const request = require('supertest');
const app = require('../../app');
const dbHelper = require('../db-helper');
const Company = require('../../models/Company');

beforeAll(async () => await dbHelper.connect());
afterEach(async () => await dbHelper.clearDatabase());
afterAll(async () => await dbHelper.closeDatabase());

describe('Company Workflow', () => {
    let companySession;
    const companyData = {
        email: 'company@test.com',
        password: 'initialPassword',
        companyName: 'Test Corp',
        isFirstLogin: true
    };

    beforeEach(async () => {
        // Create initial company
        await Company.create(companyData);

        // Login
        const res = await request(app)
            .post('/api/company/auth/login')
            .send({
                email: companyData.email,
                password: companyData.password
            });

        companySession = res.headers['set-cookie'];
    });

    it('should update password and profile', async () => {
        // Update Password
        const pwRes = await request(app)
            .put('/api/company/auth/update-password')
            .set('Cookie', companySession)
            .send({
                currentPassword: 'initialPassword',
                newPassword: 'newSecurePassword',
                confirmPassword: 'newSecurePassword'
            });
        expect(pwRes.statusCode).toBe(200);

        // Update Profile
        const profileRes = await request(app)
            .put('/api/company/profile')
            .set('Cookie', companySession)
            .send({
                companyName: 'Test Corp',
                industry: 'Tech',
                companyDescription: 'Testing',
                yearOfEstablishment: 2020,
                headOfficeLocation: 'Pune',
                websiteURL: 'http://test.com',
                contactPerson: {
                    name: 'HR',
                    email: 'hr@test.com',
                    phone: '1234567890'
                },
                companySize: 'Small',
                companyType: 'Startup'
            });
        expect(profileRes.statusCode).toBe(200);
        expect(profileRes.body.data.profileCompleted).toBe(true);
    });

    it('should prevent job posting with incomplete profile', async () => {
        const res = await request(app)
            .post('/api/company/jobs')
            .set('Cookie', companySession)
            .send({
                jobTitle: 'Developer'
            });

        expect(res.statusCode).toBe(403);
    });
});
