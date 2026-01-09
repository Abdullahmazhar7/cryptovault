// Native fetch check
if (!global.fetch) {
    console.error("Native fetch not found!");
    process.exit(1);
}

async function testRegister() {
    try {
        const res = await fetch('http://localhost:3000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test User',
                email: 'test' + Date.now() + '@example.com',
                password: 'password123'
            })
        });

        console.log('Status:', res.status);
        const data = await res.json();
        console.log('Body:', data);
    } catch (e) {
        console.error('Error:', e);
    }
}

testRegister();
