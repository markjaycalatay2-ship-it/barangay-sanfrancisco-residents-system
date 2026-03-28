const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./barangay.db');

console.log('🔍 Testing API query for community reports...');

// Test the exact query that the API uses
db.all(`SELECT r.*, u.full_name as resident_name 
        FROM reports r 
        JOIN users u ON r.user_id = u.id 
        WHERE u.status = 'approved'
        ORDER BY r.created_at DESC`, (err, reports) => {
    if (err) {
        console.error('❌ Error:', err);
    } else {
        console.log('✅ Query successful!');
        console.log('📊 Reports found:', reports.length);
        reports.forEach((report, index) => {
            console.log(`  ${index + 1}. ${report.resident_name} - ${report.description.substring(0, 50)}... (${report.status})`);
        });
    }
    
    db.close();
});
