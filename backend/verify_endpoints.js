const http = require('http');

const PORT = 5000;
const BASE_URL = `http://localhost:${PORT}/api`;

// Fresh user for Signup Test
const newUser = {
    fullName: 'Test Student',
    email: `test.student.${Date.now()}@pict.edu`,
    password: 'password123',
    rollNumber: `TE${Date.now()}`,
    department: 'CSE',
    year: 'TE',
    // Minimal required fields based on Schema/Validation
    confirmPassword: 'password123'
};

// Seeded Company Credentials (from tests/seed-data.js)
const companyCreds = {
    email: 'hr@google.com',
    password: 'google123'
};

async function request(method, path, body = null, token = null, cookie = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: '/api' + path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        if (cookie) {
            options.headers['Cookie'] = cookie;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                let json = data;
                try {
                    json = JSON.parse(data);
                } catch (e) {
                    // keep raw data if parse fails
                }
                resolve({ status: res.statusCode, headers: res.headers, body: json });
            });
        });

        req.on('error', (e) => reject(e));

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

function printResult(endpoint, method, status, code, extra = '') {
    const icon = (code >= 200 && code < 300) ? '✅' : '❌';
    console.log(`${icon} [${method}] ${endpoint.padEnd(30)} -> ${code} ${status} ${extra}`);
    return { endpoint, method, status: (code >= 200 && code < 300) ? 'Working' : 'Failed', code };
}

async function verify() {
    console.log('🚀 Starting Comprehensive Endpoint Verification...\n');
    const results = [];

    // ==========================================
    // MODULE 1: USER (STUDENT)
    // ==========================================
    console.log('--- USER MODULE ---');

    let studentCookie = null;

    // 1. User Signup
    try {
        const signupRes = await request('POST', '/user/auth/register', newUser);
        results.push(printResult('/user/auth/register', 'POST', signupRes.status === 201 ? 'Created' : 'Failed', signupRes.status));
    } catch (e) { console.log('❌ Signup Error', e.body || e); }

    // 2. User Login (using the just registered user)
    try {
        const loginRes = await request('POST', '/user/auth/login', { email: newUser.email, password: newUser.password });
        results.push(printResult('/user/auth/login', 'POST', loginRes.status === 200 ? 'OK' : 'Failed', loginRes.status));

        if (loginRes.status === 200 && loginRes.headers['set-cookie']) {
            studentCookie = loginRes.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
        }
    } catch (e) { console.log('❌ Login Error', e.body || e); }

    // 3. User Authenticated Routes
    if (studentCookie) {
        // Profile
        const profileRes = await request('GET', '/user/profile', null, null, studentCookie);
        results.push(printResult('/user/profile', 'GET', profileRes.status === 200 ? 'OK' : 'Failed', profileRes.status));

        // Jobs
        const jobsRes = await request('GET', '/user/jobs', null, null, studentCookie);
        results.push(printResult('/user/jobs', 'GET', jobsRes.status === 200 ? 'OK' : 'Failed', jobsRes.status));

        // Recommended Jobs (Fallback Check)
        const recRes = await request('GET', '/user/jobs/recommended', null, null, studentCookie);
        results.push(printResult('/user/jobs/recommended', 'GET', recRes.status === 200 ? 'OK' : 'Failed', recRes.status));

        // Applications
        const appsRes = await request('GET', '/user/applications', null, null, studentCookie);
        results.push(printResult('/user/applications', 'GET', appsRes.status === 200 ? 'OK' : 'Failed', appsRes.status));
    } else {
        console.log('⚠️ Skipping authenticated User tests due to login failure.');
    }

    console.log('\n--- COMPANY MODULE ---');

    let companyCookie = null;

    // 4. Company Login
    try {
        // Attempt login with seeded credentials
        const loginRes = await request('POST', '/company/auth/login', companyCreds);
        results.push(printResult('/company/auth/login', 'POST', loginRes.status === 200 ? 'OK' : 'Failed', loginRes.status));

        if (loginRes.status === 200 && loginRes.headers['set-cookie']) {
            companyCookie = loginRes.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
        }
    } catch (e) { console.log('❌ Company Login Error', e); }

    // 5. Company Authenticated Routes
    if (companyCookie) {
        // Profile
        const profileRes = await request('GET', '/company/profile', null, null, companyCookie);
        results.push(printResult('/company/profile', 'GET', profileRes.status === 200 ? 'OK' : 'Failed', profileRes.status));

        // Posted Jobs
        const jobsRes = await request('GET', '/company/jobs', null, null, companyCookie);
        results.push(printResult('/company/jobs', 'GET', jobsRes.status === 200 ? 'OK' : 'Failed', jobsRes.status));

        // Applications Received
        const appsRes = await request('GET', '/company/applications', null, null, companyCookie);
        results.push(printResult('/company/applications', 'GET', appsRes.status === 200 ? 'OK' : 'Failed', appsRes.status));

        // Students List (if exists)
        // const studentsRes = await request('GET', '/company/students', null, null, companyCookie);
        // results.push(printResult('/company/students', 'GET', studentsRes.status === 200 ? 'OK' : 'Failed', studentsRes.status));
    } else {
        console.log('⚠️ Skipping authenticated Company tests due to login failure.');
    }

    console.log('\n----------------------------------------------');
    console.log('SUMMARY OF WORKING ENDPOINTS');
    console.table(results.filter(r => r.status === 'Working').map(r => ({ Method: r.method, Endpoint: r.endpoint })));

    console.log('\nSUMMARY OF FAILED ENDPOINTS');
    const failures = results.filter(r => r.status === 'Failed');
    if (failures.length > 0) {
        console.table(failures.map(r => ({ Method: r.method, Endpoint: r.endpoint, Code: r.code })));
    } else {
        console.log('🎉 No failures found!');
    }
}

verify();
