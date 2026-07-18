const http = require('http');

const PORT = 5000;

// UNIQUE DATA GENERATORS
const uniqueId = Date.now();
const newUser = {
    fullName: `Test Student ${uniqueId}`,
    email: `student.${uniqueId}@pict.edu`,
    password: 'password123',
    rollNumber: `TE${uniqueId}`,
    department: 'CSE', // Must be Enum
    year: 'TE',
    confirmPassword: 'password123'
};

const companyCreds = {
    email: 'hr@google.com',
    password: 'google123'
};

const newJob = {
    jobTitle: `Software Engineer ${uniqueId}`,
    jobDescription: 'Great job opportunity with amazing benefits.',
    offerType: 'Full-Time',
    numberOfOpenings: 5,
    department: 'CSE',
    workMode: 'Remote',
    applicationDeadline: new Date(Date.now() + 86400000).toISOString(),
    compensation: {
        type: 'Fixed',
        amount: 1500000
    },
    eligibilityCriteria: {
        minCGPA: 7.5,
        allowedBranches: ['CSE', 'IT']
    },
    skillsRequired: ['JavaScript', 'Node.js']
};

// UTILS
async function request(method, path, body = null, token = null, cookie = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: '/api' + path,
            method: method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (token) options.headers['Authorization'] = `Bearer ${token}`;
        if (cookie) options.headers['Cookie'] = cookie;

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                let json = {};
                try { json = JSON.parse(data); } catch (e) { }
                resolve({
                    status: res.statusCode,
                    body: json,
                    headers: res.headers
                });
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

function log(step, msg, success) {
    console.log(`${success ? '✅' : '❌'} [STEP ${step}] ${msg}`);
}

async function runTests() {
    console.log(`🚀 STARTING COMPREHENSIVE ENDPOINT TEST (ID: ${uniqueId})\n`);

    let studentCookie = null;
    let companyCookie = null;
    let jobId = null;
    let applicationId = null;

    // ==========================================
    // PHASE 1: STUDENT FLOW
    // ==========================================

    // 1. Register
    const regRes = await request('POST', '/user/auth/register', newUser);
    log(1, `Student Register: ${regRes.status}`, regRes.status === 201);

    // 2. Login
    const loginRes = await request('POST', '/user/auth/login', { email: newUser.email, password: newUser.password });
    log(2, `Student Login: ${loginRes.status}`, loginRes.status === 200);
    if (loginRes.status === 200) studentCookie = loginRes.headers['set-cookie'][0].split(';')[0];

    // 3. Update Profile (Section 1 - Personal)
    const updateProfileRes = await request('PUT', '/user/profile/personal-info', {
        mobile: '9876543210',
        gender: 'Male',
        currentAddress: 'Pune, India'
    }, null, studentCookie);
    log(3, `Update Profile (Personal): ${updateProfileRes.status}`, updateProfileRes.status === 200);

    // 4. Update Skills (For matching)
    const updateSkillsRes = await request('PUT', '/user/profile/skills-interests', {
        technicalSkills: {
            programmingLanguages: ['JavaScript', 'Python'],
            frameworks: ['React', 'Node.js']
        }
    }, null, studentCookie);
    log(4, `Update Skills: ${updateSkillsRes.status}`, updateSkillsRes.status === 200);

    // ==========================================
    // PHASE 2: COMPANY FLOW
    // ==========================================

    // 5. Company Login
    const compLoginRes = await request('POST', '/company/auth/login', companyCreds);
    log(5, `Company Login: ${compLoginRes.status}`, compLoginRes.status === 200);
    if (compLoginRes.status === 200) companyCookie = compLoginRes.headers['set-cookie'][0].split(';')[0];

    // 6. Update Company Profile
    const updateCompRes = await request('PUT', '/company/profile', {
        companySize: 'Medium',
        companyType: 'Product'
    }, null, companyCookie);
    if (updateCompRes.status !== 200) console.log('DEBUG STEP 6 ERR:', JSON.stringify(updateCompRes.body));
    log(6, `Update Company Profile: ${updateCompRes.status}`, updateCompRes.status === 200);

    // 7. Create Job
    const jobRes = await request('POST', '/company/jobs', newJob, null, companyCookie);
    log(7, `Create Job Offer: ${jobRes.status}`, jobRes.status === 201);
    if (jobRes.status === 201) jobId = jobRes.body.data.job._id;

    // 8. Edit Job (PUT)
    const editJobRes = await request('PUT', `/company/jobs/${jobId}`, {
        numberOfOpenings: 10
    }, null, companyCookie);
    log(8, `Update Job Offer (Openings -> 10): ${editJobRes.status}`, editJobRes.status === 200);

    // ==========================================
    // PHASE 3: INTERACTION (APPLY & TRACK)
    // ==========================================

    // 9. Student: Browse Jobs (Check if new job appears)
    const browseRes = await request('GET', '/user/jobs?search=Software', null, null, studentCookie);
    const jobFound = browseRes.body.data?.jobs?.some(j => j._id === jobId);
    log(9, `Student Browse Jobs (Found Created Job): ${jobFound}`, jobFound);

    // 10. Student: Apply Auto (No manual ID entry)
    const applyRes = await request('POST', '/user/applications', {
        jobOfferId: jobId,
        coverLetter: 'I am a great fit.'
    }, null, studentCookie);
    log(10, `Student Apply (Auto-Profile Link): ${applyRes.status}`, applyRes.status === 201);

    // 11. Student: Track Application
    const trackRes = await request('GET', '/user/applications', null, null, studentCookie);
    const appTracked = trackRes.body.data?.applications?.length > 0;
    log(11, `Student Track Applications: ${appTracked}`, appTracked);
    if (appTracked) applicationId = trackRes.body.data.applications[0]._id;

    // ==========================================
    // PHASE 4: COMPANY MANAGEMENT (FILTER & STATUS)
    // ==========================================

    // 12. Company: Get Applicants
    const applicantsRes = await request('GET', `/company/applications?jobOfferId=${jobId}`, null, null, companyCookie);
    const applicantFound = applicantsRes.body.data?.applications?.some(a => a.user.email === newUser.email);
    log(12, `Company View Applicants: ${applicantFound}`, applicantFound);

    // 13. Company: Filter Candidates (Test Logic)
    const filterRes = await request('POST', '/company/applications/filter', {
        jobOfferId: jobId,
        departments: ['CSE'], // Should match our student
        skills: ['JavaScript'] // Should match our student
    }, null, companyCookie);
    const filterMatch = filterRes.body.data?.applications?.length > 0;
    log(13, `Company Filter Logic (Dept+Skills): ${filterMatch}`, filterMatch);

    // 14. Company: Schedule Interview (PUT)
    const scheduleRes = await request('PUT', `/company/applications/${applicationId}/schedule-interview`, {
        scheduledDate: new Date().toISOString(),
        scheduledTime: '10:00 AM',
        mode: 'Online',
        location: 'Google Meet'
    }, null, companyCookie);
    log(14, `Company Schedule Interview: ${scheduleRes.status}`, scheduleRes.status === 200);

    // 15. Student: Check Status Update
    const checkStatusRes = await request('GET', `/user/applications/${applicationId}`, null, null, studentCookie);
    const currentStatus = checkStatusRes.body.data?.application?.status;
    log(15, `Student Sees Status Update: ${currentStatus}`, currentStatus === 'Interview Scheduled');

    // 16. Company: Delete Job (Cleanup)
    const deleteRes = await request('DELETE', `/company/jobs/${jobId}`, null, null, companyCookie);
    log(16, `Company Delete Job: ${deleteRes.status}`, deleteRes.status === 200);

    console.log('\n🏁 TEST COMPLETE');
}

runTests();
