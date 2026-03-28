const mysql = require('mysql2');

console.log('🔍 Testing XAMPP MySQL with common passwords...\n');

// Common XAMPP passwords
const passwords = [
    '',
    'root',
    'admin',
    'password',
    '123456',
    'xampp',
    'mysql',
    'test',
    'user',
    'pass'
];

const host = 'localhost';
const port = 3306;
const user = 'root';

async function testPasswords() {
    for (const password of passwords) {
        try {
            console.log(`Testing password: ${password === '' ? '(empty)' : password}`);
            
            const connection = mysql.createConnection({
                host: host,
                port: port,
                user: user,
                password: password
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
            
            console.log('✅ SUCCESS! Found working password');
            console.log(`Password: ${password === '' ? '(empty)' : password}`);
            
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
    host: '${host}',
    port: ${port},
    user: '${user}',
    password: '${password}',
    database: 'barangay_system',
    charset: 'utf8mb4',
    connectionLimit: 10
};`;
                
                fs.writeFileSync('./db-config.js', configContent);
                console.log('✅ db-config.js updated automatically');
                console.log('\n🎉 Ready to start the application!');
                console.log('Run: npm start');
                
            } catch (err) {
                console.log('⚠️  Could not create database:', err.message);
            }
            
            connection.end();
            return password;
            
        } catch (error) {
            console.log('❌ Failed');
        }
    }
    
    console.log('\n❌ No working password found.');
    console.log('\n📋 Please follow these steps:');
    console.log('1. Open XAMPP Control Panel');
    console.log('2. Click "Admin" button next to MySQL');
    console.log('3. This will open phpMyAdmin');
    console.log('4. Note what username/password works in phpMyAdmin');
    console.log('5. Update db-config.js with those credentials');
    console.log('\nOr you can reset MySQL root password in XAMPP:');
    console.log('1. Stop MySQL in XAMPP');
    console.log('2. Open XAMPP shell');
    console.log('3. Run: mysql_secure_installation');
}

testPasswords().catch(console.error);
