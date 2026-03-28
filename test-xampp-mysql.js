const mysql = require('mysql2');

console.log('🔍 Testing XAMPP MySQL connection...\n');

// Test different configurations for XAMPP
const configs = [
    { name: 'XAMPP Standard', host: 'localhost', port: 3306, user: 'root', password: '' },
    { name: 'XAMPP with password', host: 'localhost', port: 3306, user: 'root', password: 'root' },
    { name: 'XAMPP Alternative Port', host: 'localhost', port: 3307, user: 'root', password: '' },
    { name: 'XAMPP 127.0.0.1', host: '127.0.0.1', port: 3306, user: 'root', password: '' },
    { name: 'XAMPP with common password', host: 'localhost', port: 3306, user: 'root', password: '123456' },
    { name: 'XAMPP with password: password', host: 'localhost', port: 3306, user: 'root', password: 'password' }
];

async function testConfigs() {
    for (const config of configs) {
        try {
            console.log(`Testing: ${config.name} (port ${config.port})`);
            
            const connection = mysql.createConnection({
                host: config.host,
                port: config.port,
                user: config.user,
                password: config.password
            });
            
            await new Promise((resolve, reject) => {
                connection.connect((err) => {
                    if (err) {
                        reject(err);
                    } else {
                        resolve();
                    }
                });
            });
            
            console.log('✅ SUCCESS! Found working configuration');
            console.log(`Host: ${config.host}:${config.port}`);
            console.log(`User: ${config.user}`);
            console.log(`Password: ${config.password === '' ? '(empty)' : config.password}`);
            
            // Test creating database
            try {
                await new Promise((resolve, reject) => {
                    connection.query('CREATE DATABASE IF NOT EXISTS barangay_system', (err) => {
                        if (err) reject(err);
                        else resolve();
                    });
                });
                console.log('✅ Database "barangay_system" created/verified');
                
                // Update db-config.js with working configuration
                const fs = require('fs');
                const configContent = `// MySQL Database Configuration
// XAMPP Configuration - AUTO-CONFIGURED

module.exports = {
    host: '${config.host}',
    port: ${config.port},
    user: '${config.user}',
    password: '${config.password}',
    database: 'barangay_system',
    charset: 'utf8mb4',
    connectionLimit: 10
};`;
                
                fs.writeFileSync('./db-config.js', configContent);
                console.log('✅ db-config.js updated automatically');
                
            } catch (err) {
                console.log('⚠️  Could not create database:', err.message);
            }
            
            connection.end();
            console.log('\n🎉 Ready to start the application!');
            console.log('Run: npm start');
            return config;
            
        } catch (error) {
            console.log('❌ Failed:', error.code || error.message);
        }
        console.log('---');
    }
    
    console.log('\n❌ No working configuration found.');
    console.log('\n📋 Manual Steps:');
    console.log('1. Open XAMPP Control Panel');
    console.log('2. Make sure MySQL is running (green status)');
    console.log('3. Click "Admin" button to open phpMyAdmin');
    console.log('4. Check what credentials work in phpMyAdmin');
    console.log('5. Update db-config.js manually with working credentials');
}

testConfigs().catch(console.error);
