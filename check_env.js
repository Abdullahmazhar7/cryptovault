const fs = require('fs');
const path = require('path');

try {
    const envPath = path.resolve(__dirname, '.env');
    if (fs.existsSync(envPath)) {
        console.log('.env file exists');
        const envContent = fs.readFileSync(envPath, 'utf8');
        const lines = envContent.split('\n');
        let found = false;
        for (const line of lines) {
            if (line.trim().startsWith('DATABASE_URL')) {
                found = true;
                console.log('Found line:', line.trim()); // Print the line to see what's there
                const parts = line.split('=');
                if (parts.length > 1) {
                    const val = parts.slice(1).join('=').trim();
                    console.log('Parsed value length:', val.length);
                    console.log('Value starts with:', val.substring(0, 10));
                } else {
                    console.log('No value found after split');
                }
                break;
            }
        }
        if (!found) console.log('DATABASE_URL key not found in file');
    } else {
        console.log('.env file not found');
    }
} catch (e) {
    console.error('Error reading .env:', e);
}
