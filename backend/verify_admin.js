const BASE_URL = 'http://localhost:5000/api';

async function verifyAdmin() {
    try {
        console.log('1. Testing Admin Login...');
        const loginRes = await fetch(`${BASE_URL}/admin/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            })
        });

        if (!loginRes.ok) throw new Error(`Login failed: ${loginRes.status}`);
        const loginData = await loginRes.json();
        console.log('✅ Login Successful:', loginData.message);

        // Get cookie from response headers if needed, but for fetch in node we might need to handle cookies manually 
        // or just rely on the session if the server uses it. 
        // However, standard fetch in node doesn't automatically store cookies like a browser.
        // For this simple test, if session is cookie-based, we need to grab the 'set-cookie' header.

        const cookie = loginRes.headers.get('set-cookie');
        const headers = {
            'Content-Type': 'application/json',
            'Cookie': cookie
        };

        console.log('\n2. Testing Dashboard Stats...');
        const statsRes = await fetch(`${BASE_URL}/admin/dashboard/stats`, { headers });
        if (!statsRes.ok) throw new Error(`Stats failed: ${statsRes.status}`);
        const statsData = await statsRes.json();
        console.log('✅ Dashboard Stats:', statsData.data.overview);

        console.log('\n3. Testing Student List...');
        const studentsRes = await fetch(`${BASE_URL}/admin/students?limit=5`, { headers });
        if (!studentsRes.ok) throw new Error(`Students list failed: ${studentsRes.status}`);
        const studentsData = await studentsRes.json();
        console.log('✅ Student List (First 5):', studentsData.data.length, 'students found');

        console.log('\n✅ Verification Complete!');
    } catch (error) {
        console.error('❌ Verification Failed:', error.message);
    }
}

verifyAdmin();
