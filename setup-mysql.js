const mysql = require('mysql2');

console.log('🔍 Testing MySQL connection...\n');

// Test different common MySQL configurations
const configs = [
    { name: 'XAMPP/WAMP (no password)', host: 'localhost', user: 'root', password: '' },
    { name: 'XAMPP/WAMP (password: root)', host: 'localhost', user: 'root', password: 'root' },
    { name: 'MAMP (password: root)', host: 'localhost', user: 'root', password: 'root' },
    { name: 'Custom (password: 123456)', host: 'localhost', user: 'root', password: '123456' },
    { name: 'Custom (password: password)', host: 'localhost', user: 'root', password: 'password' }
];

async function testConfigs() {
    for (const config of configs) {
        try {
            console.log(`Testing: ${config.name}`);
            const connection = mysql.createConnection({
                host: config.host,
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
            console.log(`Host: ${config.host}`);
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
            } catch (err) {
                console.log('⚠️  Could not create database (may need permissions)');
            }
            
            connection.end();
            return config;
            
        } catch (error) {
            console.log('❌ Failed');
        }
        console.log('---');
    }
    
    console.log('\n❌ No working configuration found.');
    console.log('\n📋 Manual Setup Required:');
    console.log('1. Make sure MySQL is installed and running');
    console.log('2. Try these common setups:');
    console.log('   - XAMPP: Start MySQL from XAMPP Control Panel');
    console.log('   - WAMP: Start MySQL from WAMP menu');
    console.log('   - MAMP: Start MySQL from MAMP');
    console.log('3. Update db-config.js with your MySQL credentials');
    console.log('4. If you don\'t have MySQL, consider installing XAMPP for easy setup');
}

testConfigs().catch(console.error);
