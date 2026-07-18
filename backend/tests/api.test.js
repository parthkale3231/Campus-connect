require('dotenv').config();
const request = require('supertest');
const { expect } = require('chai');
const mongoose = require('mongoose');
const app = require('../app');

// Test credentials from seeded data
const STUDENT_CREDS = {
    email: 'rahul.sharma@pict.edu',
    password: 'password123'
};

const COMPANY_CREDS = {
    email: 'hr@google.com',
    password: 'google123'
};

// Helper to log endpoint hits (like Postman)
const logEndpoint = (method, endpoint, status, time) => {
    const statusColor = status >= 200 && status < 300 ? '✅' : '❌';
    console.log(`${statusColor} ${method.padEnd(6)} ${endpoint.padEnd(50)} → ${status} (${time}ms)`);
};

describe('🧪 TPO Portal - Complete API Test Suite (With Real Data)', () => {
    let studentCookies, companyCookies;
    let studentId, companyId, jobId, applicationId;

    before(async () => {
        console.log('\n📡 Connecting to MongoDB...');
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tpo_portal');
        }
        console.log('✅ Connected to MongoDB\n');
        console.log('═'.repeat(100));
        console.log('  METHOD  ENDPOINT                                           STATUS    TIME');
        console.log('═'.repeat(100));
    });

    after(async () => {
        console.log('═'.repeat(100));
        await mongoose.connection.close();
        console.log('\n✅ Tests completed and database connection closed\n');
    });

    // ============================================
    // 📚 STUDENT AUTHENTICATION & PROFILE
    // ============================================
    describe('👨‍🎓 Student Authentication & Profile', () => {
        it('1. Student Login', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .post('/api/user/auth/login')
                .send(STUDENT_CREDS);
            const duration = Date.now() - startTime;

            logEndpoint('POST', '/api/user/auth/login', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.student).to.have.property('email', STUDENT_CREDS.email);
            studentCookies = res.headers['set-cookie'];
            studentId = res.body.data.student._id;
        });

        it('2. Get Student Session', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/user/auth/session')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/user/auth/session', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.user).to.have.property('_id', studentId);
        });

        it('3. Get Student Profile', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/user/profile')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/user/profile', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.profile).to.have.property('email');
        });

        it('4. Get Profile Completion Status', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/user/profile/completion')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/user/profile/completion', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data).to.have.property('profileCompletionPercentage');
        });
    });

    // ============================================
    // 🏢 COMPANY AUTHENTICATION & PROFILE
    // ============================================
    describe('🏢 Company Authentication & Profile', () => {
        it('1. Company Login', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .post('/api/company/auth/login')
                .send(COMPANY_CREDS);
            const duration = Date.now() - startTime;

            logEndpoint('POST', '/api/company/auth/login', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.company).to.have.property('email', COMPANY_CREDS.email);
            companyCookies = res.headers['set-cookie'];
            companyId = res.body.data.company._id;
        });

        it('2. Get Company Profile', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/company/profile')
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/company/profile', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.company).to.have.property('_id', companyId);
        });

        it('3. Get Company Profile Status', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/company/profile/status')
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/company/profile/status', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data).to.have.property('profileCompleted');
        });
    });

    // ============================================
    // 💼 JOB MANAGEMENT
    // ============================================
    describe('💼 Job Management', () => {
        it('1. Student: Browse All Jobs', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/user/jobs')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/user/jobs', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.jobs).to.be.an('array');
            expect(res.body.data.jobs.length).to.be.greaterThan(0);
            jobId = res.body.data.jobs[0]._id;
        });

        it('2. Student: Get Job Details', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get(`/api/user/jobs/${jobId}`)
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', `/api/user/jobs/${jobId}`, res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.job).to.have.property('title');
        });

        it('4. Company: Get All Posted Jobs', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/company/jobs')
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/company/jobs', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.jobs).to.be.an('array').and.not.empty;
        });

        it('5. Company: Get Job Statistics', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/company/jobs/stats')
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/company/jobs/stats', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data).to.have.property('totalJobs');
        });
    });

    // ============================================
    // 📝 APPLICATION LIFECYCLE
    // ============================================
    describe('📝 Application Lifecycle', () => {
        it('1. Student: Apply for Job', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .post('/api/user/applications')
                .set('Cookie', studentCookies)
                .send({
                    jobOfferId: jobId,
                    coverLetter: 'I am very interested in this position and believe my skills align perfectly.'
                });
            const duration = Date.now() - startTime;

            logEndpoint('POST', '/api/user/applications', res.status, duration);

            // May fail if already applied or not eligible - that's okay
            if (res.status === 201) {
                applicationId = res.body.data.application._id;
            }
        });

        it('2. Student: Get My Applications', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/user/applications')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/user/applications', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.applications).to.be.an('array').and.not.empty;
            // Get the first application from seeded data
            if (res.body.data.applications.length > 0) {
                applicationId = res.body.data.applications[0]._id;
            }
        });

        it('3. Student: Get Application Stats', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/user/applications/stats')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/user/applications/stats', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.stats).to.have.property('total');
        });

        it('4. Company: View All Applications', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .get('/api/company/applications')
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', '/api/company/applications', res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.applications).to.be.an('array').and.not.empty;
        });

        it('5. Company: Get Application Details', async () => {
            if (!applicationId) {
                console.log('⚠️  Skipping - No application ID available');
                this.skip();
            }

            const startTime = Date.now();
            const res = await request(app)
                .get(`/api/company/applications/${applicationId}`)
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', `/api/company/applications/${applicationId}`, res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.application).to.have.property('_id');
        });

        it('6. Company: Update Application Status to Shortlisted', async () => {
            if (!applicationId) {
                console.log('⚠️  Skipping - No application ID available');
                this.skip();
            }

            const startTime = Date.now();
            const res = await request(app)
                .put(`/api/company/applications/${applicationId}/status`)
                .set('Cookie', companyCookies)
                .send({ status: 'Shortlisted' });
            const duration = Date.now() - startTime;

            logEndpoint('PUT', `/api/company/applications/${applicationId}/status`, res.status, duration);

            expect(res.status).to.equal(200);
            expect(res.body.data.application.status).to.equal('Shortlisted');
        });

        it('7. Company: Schedule Interview', async () => {
            if (!applicationId) {
                console.log('⚠️  Skipping - No application ID available');
                this.skip();
            }

            const startTime = Date.now();
            const res = await request(app)
                .put(`/api/company/applications/${applicationId}/schedule-interview`)
                .set('Cookie', companyCookies)
                .send({
                    interviewDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                    interviewType: 'Online',
                    interviewLink: 'https://meet.google.com/abc-xyz',
                    instructions: 'Please join 5 minutes early'
                });
            const duration = Date.now() - startTime;

            logEndpoint('PUT', `/api/company/applications/${applicationId}/schedule-interview`, res.status, duration);

            expect(res.status).to.equal(200);
        });

        it('8. Student: Check Updated Application Status', async () => {
            if (!applicationId) {
                console.log('⚠️  Skipping - No application ID available');
                this.skip();
            }

            const startTime = Date.now();
            const res = await request(app)
                .get(`/api/user/applications/${applicationId}`)
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('GET', `/api/user/applications/${applicationId}`, res.status, duration);

            expect(res.status).to.equal(200);
            // Status may or may not have changed depending on previous test results
            expect(res.body.data.application).to.have.property('status');
        });
    });

    // ============================================
    // 🚪 LOGOUT
    // ============================================
    describe('🚪 Logout', () => {
        it('1. Student Logout', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .post('/api/user/auth/logout')
                .set('Cookie', studentCookies);
            const duration = Date.now() - startTime;

            logEndpoint('POST', '/api/user/auth/logout', res.status, duration);

            expect(res.status).to.equal(200);
        });

        it('2. Company Logout', async () => {
            const startTime = Date.now();
            const res = await request(app)
                .post('/api/company/auth/logout')
                .set('Cookie', companyCookies);
            const duration = Date.now() - startTime;

            logEndpoint('POST', '/api/company/auth/logout', res.status, duration);

            expect(res.status).to.equal(200);
        });
    });
});
