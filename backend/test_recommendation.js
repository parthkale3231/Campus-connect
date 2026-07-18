const http = require('http');

const PORT = 5000;
const uniqueId = Date.now();

// 1. Company Data
const companyCreds = { email: 'hr@google.com', password: 'google123' };

// 2. Job Data (Requires Java + Spring)
const javaJob = {
    jobTitle: `Java Developer ${uniqueId}`,
    jobDescription: 'Looking for an expert in Java and Spring Boot framework.',
    offerType: 'Full-Time',
    numberOfOpenings: 2,
    department: 'CSE',
    workMode: 'Onsite',
    applicationDeadline: new Date(Date.now() + 86400000).toISOString(),
    compensation: { type: 'Fixed', amount: 1200000 },
    eligibilityCriteria: { minCGPA: 7.0, allowedBranches: ['CSE'] },
    requiredSkills: ['Java', 'Spring Boot'] // KEY FACTOR
};

// 3. Candidate A: PERFECT MATCH (Java + Spring)
const candidateGood = {
    fullName: `Good Match ${uniqueId}`,
    email: `good.${uniqueId}@pict.edu`,
    password: 'password123',
    rollNumber: `GM${uniqueId}`,
    department: 'CSE',
    year: 'BE',
    confirmPassword: 'password123'
};

// 4. Candidate B: POOR MATCH (Python only)
const candidateBad = {
    fullName: `Bad Match ${uniqueId}`,
    email: `bad.${uniqueId}@pict.edu`,
    password: 'password123',
    rollNumber: `BM${uniqueId}`,
    department: 'CSE',
    year: 'BE',
    confirmPassword: 'password123'
};

async function request(method, path, body = null, token = null, cookie = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: PORT,
            path: '/api' + path,
            method: method,
            headers: { 'Content-Type': 'application/json' }
        };
        if (cookie) options.headers['Cookie'] = cookie;

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', () => {
                try { resolve({ status: res.statusCode, body: JSON.parse(data), headers: res.headers }); }
                catch (e) { resolve({ status: res.statusCode, body: data }); }
            });
        });
        req.on('error', reject);
        if (body) req.write(JSON.stringify(body));
        req.end();
    });
}

async function runTest() {
    console.log('🧪 STARTING RECOMMENDATION LOGIC TEST...');
    let companyCookie = null;
    let studentGoodCookie = null;
    let studentBadCookie = null;

    try {
        // --- SETUP ---

        // 1. Login Company
        const loginRes = await request('POST', '/company/auth/login', companyCreds);
        companyCookie = loginRes.headers['set-cookie'][0].split(';')[0];
        console.log(`✅ Company Login: ${loginRes.status}`);

        // 2. Post Java Job
        const jobRes = await request('POST', '/company/jobs', javaJob, null, companyCookie);
        console.log(`✅ Java Job Created: ${jobRes.status}`);

        // DEBUG: Verify Job Skills in DB
        const jobsRes = await request('GET', '/company/jobs', null, null, companyCookie);
        const myJob = jobsRes.body.data.jobs.find(j => j.jobTitle === javaJob.jobTitle);
        if (myJob) {
            console.log('DEBUG Created Job Skills:', myJob.requiredSkills);
        } else {
            console.log('❌ Created Job NOT FOUND in Company Job List');
        }

        // 3. Register & Setup "Good Match" Student
        await request('POST', '/user/auth/register', candidateGood);
        const loginGood = await request('POST', '/user/auth/login', { email: candidateGood.email, password: candidateGood.password });
        studentGoodCookie = loginGood.headers['set-cookie'][0].split(';')[0];

        // Add matching skills
        const skillUpdateRes = await request('PUT', '/user/profile/skills-interests', {
            technicalSkills: {
                programmingLanguages: ['Java'],
                frameworks: ['Spring Boot'] // Match
            }
        }, null, studentGoodCookie);
        console.log(`✅ Good Candidate Prepared (Skills: Java, Spring Boot): ${skillUpdateRes.status}`);

        // DEBUG: Fetch Profile to verify
        const profileRes = await request('GET', '/user/profile', null, null, studentGoodCookie);
        console.log('DEBUG Good Candidate Skills:', JSON.stringify(profileRes.body.data.user.skillsAndInterests, null, 2));

        // 4. Register & Setup "Bad Match" Student
        await request('POST', '/user/auth/register', candidateBad);
        const loginBad = await request('POST', '/user/auth/login', { email: candidateBad.email, password: candidateBad.password });
        studentBadCookie = loginBad.headers['set-cookie'][0].split(';')[0];

        // Add non-matching skills
        await request('PUT', '/user/profile/skills-interests', {
            technicalSkills: {
                programmingLanguages: ['Python'],
                frameworks: ['Django'] // Mismatch
            }
        }, null, studentBadCookie);
        console.log(`✅ Bad Candidate Prepared (Skills: Python, Django)`);

        // --- VERIFICATION ---

        // 5. Get Recommended Students as Company
        console.log('\n🔄 Fetching Recommendations...');
        const recRes = await request('GET', '/company/students/recommended', null, null, companyCookie);

        if (recRes.status === 200) {
            const students = recRes.body.data.students;
            console.log(`\n📊 RECOMMENDATION RESULTS (${students.length} candidates found):`);

            const goodRank = students.find(s => s.email === candidateGood.email);
            const badRank = students.find(s => s.email === candidateBad.email);

            if (goodRank) console.log(`   🟢 Good Match Score: ${goodRank.matchScore} (Ranked for: ${goodRank.recommendedFor})`);
            else console.log(`   ❌ Good Match NOT FOUND`);

            if (badRank) console.log(`   🔴 Bad Match Score: ${badRank.matchScore} (Ranked for: ${badRank.recommendedFor})`);
            else console.log(`   🔸 Bad Match NOT FOUND (Correct if score too low/filtered)`);

            // ASSERTION
            if (goodRank && badRank) {
                if (goodRank.matchScore > badRank.matchScore) {
                    console.log('\n✅ SUCCESS: Recommendation Engine correctly ranked matching candidate higher.');
                } else {
                    console.log('\n❌ FAILURE: Bad match scored higher or equal!');
                }
            } else if (goodRank && !badRank) {
                console.log('\n✅ SUCCESS: Only Good Match was recommended (Bad Match filtered out).');
            }
        } else {
            console.log(`❌ Failed to fetch recommendations: ${recRes.status}`);
        }

    } catch (e) {
        console.error('❌ TEST FAILED:', e);
    }
}

runTest();
