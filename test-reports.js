const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./barangay.db');

console.log('🔍 Testing database and reports...');

// Check if admin user exists
db.get('SELECT * FROM users WHERE username = "admin"', (err, admin) => {
    if (err) {
        console.error('Error finding admin:', err);
    } else if (admin) {
        console.log('✅ Admin user found:', admin.full_name, 'Status:', admin.status, 'Role:', admin.role);
    } else {
        console.log('❌ Admin user not found');
    }
});

// Check if there are any reports
db.all('SELECT r.*, u.full_name, u.username FROM reports r JOIN users u ON r.user_id = u.id', (err, reports) => {
    if (err) {
        console.error('Error fetching reports:', err);
    } else {
        console.log('📊 Total reports in database:', reports.length);
        reports.forEach((report, index) => {
            console.log(`  ${index + 1}. ${report.full_name} (@${report.username}) - ${report.status}`);
        });
    }
});

// Check if there are any users
db.all('SELECT id, full_name, username, role, status FROM users', (err, users) => {
    if (err) {
        console.error('Error fetching users:', err);
    } else {
        console.log('👥 Total users in database:', users.length);
        users.forEach((user, index) => {
            console.log(`  ${index + 1}. ${user.full_name} (@${user.username}) - ${user.role} - ${user.status}`);
        });
    }
});

// Close database after queries
setTimeout(() => {
    db.close();
    console.log('🔍 Database test completed');
}, 1000);
