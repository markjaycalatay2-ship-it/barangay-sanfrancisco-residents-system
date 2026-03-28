console.log('🔍 Testing server setup...\n');

// Test 1: Check if required modules are installed
try {
    const express = require('express');
    console.log('✅ Express installed');
} catch (e) {
    console.log('❌ Express not installed - run: npm install express');
}

try {
    const sqlite3 = require('sqlite3');
    console.log('✅ SQLite3 installed');
} catch (e) {
    console.log('❌ SQLite3 not installed - run: npm install sqlite3');
}

try {
    const bcrypt = require('bcrypt');
    console.log('✅ Bcrypt installed');
} catch (e) {
    console.log('❌ Bcrypt not installed - run: npm install bcrypt');
}

// Test 2: Check if database can be created
const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('./test.db', (err) => {
    if (err) {
        console.log('❌ Database creation failed:', err.message);
    } else {
        console.log('✅ Database connection successful');
        db.close();
    }
});

// Test 3: Check if port 3000 is available
const net = require('net');
const server = net.createServer();

server.listen(3000, () => {
    console.log('❌ Port 3000 is already in use');
    server.close();
});

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log('❌ Port 3000 is already in use');
    } else {
        console.log('✅ Port 3000 is available');
    }
});

console.log('\n📋 If everything shows ✅, try running:');
console.log('node server-sqlite.js');
console.log('\nIf you see ❌, run: npm install');
