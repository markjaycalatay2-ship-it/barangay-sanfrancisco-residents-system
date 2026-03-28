const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./barangay.db');

console.log('🔧 Creating test report...');

// Find the resident user ID
db.get('SELECT id FROM users WHERE username = "markjay123"', (err, user) => {
    if (err) {
        console.error('Error finding user:', err);
        return;
    }
    
    if (!user) {
        console.log('❌ Resident user not found');
        return;
    }
    
    console.log('✅ Found resident user ID:', user.id);
    
    // Insert a test report
    const testReport = {
        user_id: user.id,
        description: 'Street lights are not working along the main road. This has been ongoing for 3 days and poses safety risks for residents at night.',
        date_time: '2024-01-15 19:30:00',
        location: 'Main Street, Barangay San Francisco',
        involved_persons: 'Multiple residents affected',
        cause: 'Electrical malfunction or maintenance issue'
    };
    
    db.run(
        `INSERT INTO reports (user_id, description, date_time, location, involved_persons, cause) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [testReport.user_id, testReport.description, testReport.date_time, 
         testReport.location, testReport.involved_persons, testReport.cause],
        function(err) {
            if (err) {
                console.error('Error creating test report:', err);
            } else {
                console.log('✅ Test report created successfully with ID:', this.lastID);
                
                // Verify the report was created
                db.get('SELECT * FROM reports WHERE id = ?', [this.lastID], (err, report) => {
                    if (err) {
                        console.error('Error verifying report:', err);
                    } else {
                        console.log('✅ Report verification successful:');
                        console.log('   Description:', report.description.substring(0, 50) + '...');
                        console.log('   Status:', report.status);
                        console.log('   Created:', report.created_at);
                    }
                    
                    db.close();
                    console.log('🎉 Test report creation completed');
                    console.log('📱 Now you can test the admin reports functionality!');
                });
            }
        }
    );
});
