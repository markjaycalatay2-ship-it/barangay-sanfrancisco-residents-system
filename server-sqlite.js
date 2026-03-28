const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Check if running on Vercel
const isVercel = process.env.VERCEL === '1';

// In-memory data storage for Vercel serverless
const users = [
    {
        id: 1,
        full_name: 'Administrator',
        age: 35,
        gender: 'Other',
        username: 'admin',
        password: bcrypt.hashSync('admin123', 10),
        contact_number: '123-456-7890',
        address: 'Barangay Hall',
        role: 'admin',
        status: 'approved',
        last_login: null,
        created_at: new Date().toISOString()
    }
];

const reports = [];
const logs = [];

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(session({
    secret: process.env.SESSION_SECRET || 'barangay-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: { 
        maxAge: 24 * 60 * 60 * 1000,
        secure: isVercel
    }
}));

// Middleware to check if user is logged in
function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.redirect('/login');
    }
}

// Middleware to check if user is admin
function isAdmin(req, res, next) {
    if (req.session.role === 'admin') {
        next();
    } else {
        res.redirect('/resident-dashboard');
    }
}

// Routes
app.get('/', (req, res) => {
    if (req.session.userId) {
        if (req.session.role === 'admin') {
            res.redirect('/admin-dashboard');
        } else {
            res.redirect('/resident-dashboard');
        }
    } else {
        res.sendFile(__dirname + '/public/login.html');
    }
});

app.get('/login', (req, res) => {
    res.sendFile(__dirname + '/public/login.html');
});

app.get('/register', (req, res) => {
    res.sendFile(__dirname + '/public/register.html');
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    const user = users.find(u => u.username === username);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }
    
    bcrypt.compare(password, user.password, (err, result) => {
        if (result) {
            if (user.status === 'pending') {
                return res.status(403).json({ success: false, message: 'Your account is pending admin approval.' });
            } else if (user.status === 'rejected') {
                return res.status(403).json({ success: false, message: 'Your registration has been rejected.' });
            }
            
            req.session.userId = user.id;
            req.session.username = user.username;
            req.session.fullName = user.full_name;
            req.session.role = user.role;
            
            user.last_login = new Date().toISOString();
            
            logs.push({
                user_id: user.id,
                action: 'Login',
                timestamp: new Date().toISOString()
            });
            
            res.json({ success: true, role: user.role });
        } else {
            res.status(401).json({ success: false, message: 'Invalid username or password' });
        }
    });
});

app.post('/register', (req, res) => {
    const { full_name, age, gender, username, password, contact_number, address } = req.body;
    
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ success: false, message: 'Username already exists' });
    }
    
    const hashedPassword = bcrypt.hashSync(password, 10);
    const newId = users.length + 1;
    
    users.push({
        id: newId,
        full_name,
        age: parseInt(age),
        gender,
        username,
        password: hashedPassword,
        contact_number,
        address,
        role: 'resident',
        status: 'pending',
        last_login: null,
        created_at: new Date().toISOString()
    });
    
    logs.push({
        user_id: newId,
        action: 'Registration - Pending Approval',
        timestamp: new Date().toISOString()
    });
    
    res.json({ success: true, message: 'Registration successful! Your account is pending admin approval.' });
});

app.get('/admin-dashboard', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(__dirname + '/public/admin-dashboard.html');
});

app.get('/resident-dashboard', isAuthenticated, (req, res) => {
    res.sendFile(__dirname + '/public/resident-dashboard.html');
});

app.get('/new-report', isAuthenticated, (req, res) => {
    res.sendFile(__dirname + '/public/new-report.html');
});

app.get('/my-reports', isAuthenticated, (req, res) => {
    res.sendFile(__dirname + '/public/my-reports.html');
});

app.get('/manage-reports', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(__dirname + '/public/manage-reports.html');
});

app.get('/resident-directory', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(__dirname + '/public/resident-directory.html');
});

app.get('/transaction-history', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(__dirname + '/public/transaction-history.html');
});

app.get('/user-approval', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(__dirname + '/public/user-approval.html');
});

// API Routes
app.get('/api/user-info', isAuthenticated, (req, res) => {
    res.json({
        userId: req.session.userId,
        username: req.session.username,
        fullName: req.session.fullName,
        role: req.session.role
    });
});

app.post('/api/reports', isAuthenticated, (req, res) => {
    const { description, date_time, location, involved_persons, cause } = req.body;
    
    const newReport = {
        id: reports.length + 1,
        user_id: req.session.userId,
        description,
        date_time,
        location,
        involved_persons: involved_persons || '',
        cause: cause || '',
        status: 'pending',
        created_at: new Date().toISOString()
    };
    
    reports.push(newReport);
    
    logs.push({
        user_id: req.session.userId,
        action: 'Created report',
        timestamp: new Date().toISOString()
    });
    
    res.json({ success: true, message: 'Report created successfully' });
});

app.get('/api/reports', isAuthenticated, (req, res) => {
    const userReports = req.session.role === 'admin' 
        ? reports.map(r => {
            const user = users.find(u => u.id === r.user_id);
            return { ...r, resident_name: user ? user.full_name : 'Unknown', username: user ? user.username : 'Unknown' };
        })
        : reports.filter(r => {
            const user = users.find(u => u.id === r.user_id);
            return user && user.status === 'approved';
        }).map(r => {
            const user = users.find(u => u.id === r.user_id);
            return { ...r, resident_name: user ? user.full_name : 'Unknown' };
        });
    
    res.json(userReports);
});

// API endpoint for user's own reports only
app.get('/api/my-reports', isAuthenticated, (req, res) => {
    const userReports = reports
        .filter(r => r.user_id === req.session.userId)
        .map(r => ({ ...r, username: req.session.username }));
    
    res.json(userReports);
});

app.put('/api/reports/:id', isAuthenticated, (req, res) => {
    const reportId = parseInt(req.params.id);
    const { description, date_time, location, involved_persons, cause } = req.body;
    
    const report = reports.find(r => r.id === reportId);
    if (!report) {
        return res.status(404).json({ success: false, message: 'Report not found' });
    }
    
    if (req.session.role !== 'admin' && report.user_id !== req.session.userId) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    
    report.description = description;
    report.date_time = date_time;
    report.location = location;
    report.involved_persons = involved_persons;
    report.cause = cause;
    
    logs.push({
        user_id: req.session.userId,
        action: `Updated report ${reportId}`,
        timestamp: new Date().toISOString()
    });
    
    res.json({ success: true, message: 'Report updated successfully' });
});

app.put('/api/reports/:id/status', isAuthenticated, isAdmin, (req, res) => {
    const { status } = req.body;
    const reportId = parseInt(req.params.id);
    
    const report = reports.find(r => r.id === reportId);
    if (!report) {
        return res.status(404).json({ success: false, message: 'Report not found' });
    }
    
    report.status = status;
    
    logs.push({
        user_id: req.session.userId,
        action: `Updated report ${reportId} status to ${status}`,
        timestamp: new Date().toISOString()
    });
    
    res.json({ success: true, message: 'Report updated successfully' });
});

app.delete('/api/reports/:id', isAuthenticated, (req, res) => {
    const reportId = parseInt(req.params.id);
    
    const reportIndex = reports.findIndex(r => r.id === reportId);
    if (reportIndex === -1) {
        return res.status(404).json({ success: false, message: 'Report not found' });
    }
    
    const report = reports[reportIndex];
    if (req.session.role !== 'admin' && report.user_id !== req.session.userId) {
        return res.status(403).json({ success: false, message: 'Unauthorized' });
    }
    
    reports.splice(reportIndex, 1);
    
    logs.push({
        user_id: req.session.userId,
        action: `Deleted report ${reportId}`,
        timestamp: new Date().toISOString()
    });
    
    res.json({ success: true, message: 'Report deleted successfully' });
});

app.get('/api/residents', isAuthenticated, isAdmin, (req, res) => {
    const residents = users
        .filter(u => u.role === 'resident' && u.status === 'approved')
        .map(u => ({
            id: u.id,
            full_name: u.full_name,
            age: u.age,
            gender: u.gender,
            username: u.username,
            last_login: u.last_login,
            contact_number: u.contact_number,
            address: u.address
        }));
    res.json(residents);
});

app.get('/api/logs', isAuthenticated, isAdmin, (req, res) => {
    const logsWithUsers = logs.map(l => {
        const user = users.find(u => u.id === l.user_id);
        return {
            ...l,
            full_name: user ? user.full_name : 'Unknown',
            username: user ? user.username : 'Unknown'
        };
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    res.json(logsWithUsers);
});

app.get('/api/statistics', isAuthenticated, isAdmin, (req, res) => {
    const stats = {
        total_reports: reports.length,
        pending_reports: reports.filter(r => r.status === 'pending').length,
        ongoing_reports: reports.filter(r => r.status === 'ongoing').length,
        resolved_reports: reports.filter(r => r.status === 'resolved').length
    };
    res.json(stats);
});

// User Approval API endpoints
app.get('/api/pending-users', isAuthenticated, isAdmin, (req, res) => {
    const pendingUsers = users
        .filter(u => u.status === 'pending' && u.role !== 'admin')
        .map(u => ({
            id: u.id,
            full_name: u.full_name,
            age: u.age,
            gender: u.gender,
            username: u.username,
            contact_number: u.contact_number,
            address: u.address,
            created_at: u.created_at
        }));
    res.json(pendingUsers);
});

// Get all users for statistics
app.get('/api/users', isAuthenticated, isAdmin, (req, res) => {
    const allUsers = users.map(u => ({
        id: u.id,
        full_name: u.full_name,
        username: u.username,
        role: u.role,
        status: u.status
    }));
    res.json(allUsers);
});

app.put('/api/users/:id/approve', isAuthenticated, isAdmin, (req, res) => {
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.status = 'approved';
    logs.push({
        user_id: req.session.userId,
        action: `Approved user ${userId}`,
        timestamp: new Date().toISOString()
    });
    res.json({ success: true, message: 'User approved successfully' });
});

app.put('/api/users/:id/reject', isAuthenticated, isAdmin, (req, res) => {
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);
    if (!user) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    user.status = 'rejected';
    logs.push({
        user_id: req.session.userId,
        action: `Rejected user ${userId}`,
        timestamp: new Date().toISOString()
    });
    res.json({ success: true, message: 'User rejected successfully' });
});

app.delete('/api/users/:id', isAuthenticated, isAdmin, (req, res) => {
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
        return res.status(404).json({ success: false, message: 'User not found' });
    }
    // Delete user's reports and logs
    for (let i = reports.length - 1; i >= 0; i--) {
        if (reports[i].user_id === userId) reports.splice(i, 1);
    }
    for (let i = logs.length - 1; i >= 0; i--) {
        if (logs[i].user_id === userId) logs.splice(i, 1);
    }
    users.splice(userIndex, 1);
    logs.push({
        user_id: req.session.userId,
        action: `Deleted user ${userId}`,
        timestamp: new Date().toISOString()
    });
    res.json({ success: true, message: 'User deleted successfully' });
});

app.post('/logout', (req, res) => {
    if (req.session.userId) {
        logs.push({
            user_id: req.session.userId,
            action: 'Logout',
            timestamp: new Date().toISOString()
        });
    }
    
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({ success: false, message: 'Logout failed' });
        } else {
            res.json({ success: true, message: 'Logged out successfully' });
        }
    });
});

// Start server (only if not on Vercel)
if (!isVercel) {
    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log('📊 Database: In-memory storage (Vercel compatible)');
        console.log('👤 Default admin: username=admin, password=admin123');
        console.log('\n🌐 Open your browser and navigate to: http://localhost:3000');
    });
}

// Export for Vercel serverless functions
module.exports = app;
