const request = require('supertest');
const app = require('../../app');
const dbHelper = require('../db-helper');

beforeAll(async () => await dbHelper.connect());
afterEach(async () => await dbHelper.clearDatabase());
afterAll(async () => await dbHelper.closeDatabase());

describe('Student Authentication', () => {
    const studentData = {
        fullName: 'Test Student',
        email: 'test.student@pict.edu',
        password: 'password123',
        rollNumber: 'CS21B001',
        department: 'CSE',
        year: 'SE'
    };

    it('should register a new student', async () => {
        const res = await request(app)
            .post('/api/user/auth/register')
            .send(studentData);

        expect(res.statusCode).toBe(201);
        expect(res.body.data.student.email).toBe(studentData.email);
        expect(res.body.data.student.profileCompleted).toBe(false);
    });

    it('should not register duplicate email', async () => {
        await request(app).post('/api/user/auth/register').send(studentData);

        const res = await request(app)
            .post('/api/user/auth/register')
            .send(studentData);

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toMatch(/already registered/);
    });

    it('should login successfully', async () => {
        await request(app).post('/api/user/auth/register').send(studentData);

        const res = await request(app)
            .post('/api/user/auth/login')
            .send({
                email: studentData.email,
                password: studentData.password
            });

        expect(res.statusCode).toBe(200);
        expect(res.body.data.student.email).toBe(studentData.email);
        expect(res.headers['set-cookie']).toBeDefined();
    });

    it('should fail login with wrong password', async () => {
        await request(app).post('/api/user/auth/register').send(studentData);

        const res = await request(app)
            .post('/api/user/auth/login')
            .send({
                email: studentData.email,
                password: 'wrongpassword'
            });

        expect(res.statusCode).toBe(401);
    });
});
