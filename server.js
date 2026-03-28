const express = require('express');
const session = require('express-session');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const path = require('path');
const bodyParser = require('body-parser');
const dbConfig = require('./db-config');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static('public'));
app.use(session({
    secret: 'barangay-secret-key-2024',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Database connection
let db;

async function initializeDatabase() {
    try {
        // Connect to MySQL without database first
        const connection = await mysql.createConnection({
            host: dbConfig.host,
            user: dbConfig.user,
            password: dbConfig.password
        });
        
        // Create database if it doesn't exist
        await connection.execute(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
        await connection.end();
        
        // Connect to the specific database
        db = await mysql.createConnection(dbConfig);
        console.log('Connected to MySQL database.');
        
        // Create tables
        await createTables();
        
        // Create default admin user
        await createDefaultAdmin();
        
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
}

// Create database tables
async function createTables() {
    try {
        // Users table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                full_name VARCHAR(255) NOT NULL,
                age INT NOT NULL,
                gender VARCHAR(50) NOT NULL,
                username VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                contact_number VARCHAR(50) NOT NULL,
                address VARCHAR(255) NOT NULL,
                role ENUM('resident', 'admin') DEFAULT 'resident',
                last_login DATETIME,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Reports table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS reports (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                description TEXT NOT NULL,
                date_time DATETIME NOT NULL,
                location VARCHAR(255) NOT NULL,
                involved_persons TEXT,
                cause TEXT,
                status ENUM('pending', 'ongoing', 'resolved') DEFAULT 'pending',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `);

        // Logs table
        await db.execute(`
            CREATE TABLE IF NOT EXISTS logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                action VARCHAR(255) NOT NULL,
                timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
            )
        `);
        
        console.log('Database tables created successfully.');
    } catch (error) {
        console.error('Error creating tables:', error);
        throw error;
    }
}

// Create default admin user
async function createDefaultAdmin() {
    try {
        const [existingAdmin] = await db.execute('SELECT id FROM users WHERE username = ?', ['admin']);
        
        if (existingAdmin.length === 0) {
            const hashedPassword = bcrypt.hashSync('admin123', 10);
            await db.execute(`
                INSERT INTO users (full_name, age, gender, username, password, contact_number, address, role) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `, ['Administrator', 35, 'Other', 'admin', hashedPassword, '123-456-7890', 'Barangay Hall', 'admin']);
            console.log('Default admin user created.');
        }
    } catch (error) {
        console.error('Error creating default admin:', error);
    }
}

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
        res.sendFile(path.join(__dirname, 'public', 'login.html'));
    }
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const [users] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);
        const user = users[0];
        
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
        }
        
        const result = await bcrypt.compare(password, user.password);
        if (result) {
            req.session.userId = user.id;
            req.session.username = user.username;
            req.session.fullName = user.full_name;
            req.session.role = user.role;
            
            // Update last login
            await db.execute('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?', [user.id]);
            
            // Log login activity
            await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [user.id, 'Login']);
            
            res.json({ success: true, role: user.role });
        } else {
            res.status(401).json({ success: false, message: 'Invalid username or password' });
        }
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
});

app.post('/register', async (req, res) => {
    const { full_name, age, gender, username, password, contact_number, address } = req.body;
    
    // Hash password
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    try {
        const [result] = await db.execute(
            'INSERT INTO users (full_name, age, gender, username, password, contact_number, address) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [full_name, age, gender, username, hashedPassword, contact_number, address]
        );
        
        // Log registration activity
        await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [result.insertId, 'Registration']);
        res.json({ success: true, message: 'Registration successful' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            res.status(400).json({ success: false, message: 'Username already exists' });
        } else {
            console.error('Registration error:', error);
            res.status(500).json({ success: false, message: 'Registration failed' });
        }
    }
});

app.get('/resident-dashboard', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'resident-dashboard.html'));
});

app.get('/admin-dashboard', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

app.get('/new-report', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'new-report.html'));
});

app.get('/my-reports', isAuthenticated, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'my-reports.html'));
});

app.get('/manage-reports', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'manage-reports.html'));
});

app.get('/resident-directory', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'resident-directory.html'));
});

app.get('/transaction-history', isAuthenticated, isAdmin, (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'transaction-history.html'));
});

// API Routes
app.get('/api/user-info', isAuthenticated, (req, res) => {
    res.json({
        username: req.session.username,
        fullName: req.session.fullName,
        role: req.session.role
    });
});

app.post('/api/reports', isAuthenticated, async (req, res) => {
    const { description, date_time, location, involved_persons, cause } = req.body;
    
    try {
        const [result] = await db.execute(
            'INSERT INTO reports (user_id, description, date_time, location, involved_persons, cause) VALUES (?, ?, ?, ?, ?, ?)',
            [req.session.userId, description, date_time, location, involved_persons, cause]
        );
        
        // Log report creation
        await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, 'Created report']);
        res.json({ success: true, message: 'Report created successfully' });
    } catch (error) {
        console.error('Create report error:', error);
        res.status(500).json({ success: false, message: 'Failed to create report' });
    }
});

app.get('/api/reports', isAuthenticated, async (req, res) => {
    try {
        let reports;
        if (req.session.role === 'admin') {
            // Admin can see all reports
            const [rows] = await db.execute(`
                SELECT r.*, u.full_name as resident_name 
                FROM reports r 
                JOIN users u ON r.user_id = u.id 
                ORDER BY r.created_at DESC
            `);
            reports = rows;
        } else {
            // Residents can only see their own reports
            const [rows] = await db.execute(
                'SELECT * FROM reports WHERE user_id = ? ORDER BY created_at DESC', 
                [req.session.userId]
            );
            reports = rows;
        }
        res.json(reports);
    } catch (error) {
        console.error('Fetch reports error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch reports' });
    }
});

app.put('/api/reports/:id', isAuthenticated, async (req, res) => {
    const reportId = req.params.id;
    const { description, date_time, location, involved_persons, cause } = req.body;
    
    try {
        // Check if user owns the report or is admin
        if (req.session.role === 'admin') {
            // Admin can update any report
            await db.execute(
                'UPDATE reports SET description = ?, date_time = ?, location = ?, involved_persons = ?, cause = ? WHERE id = ?',
                [description, date_time, location, involved_persons, cause, reportId]
            );
            
            // Log update
            await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, `Updated report ${reportId}`]);
            res.json({ success: true, message: 'Report updated successfully' });
        } else {
            // Check if report belongs to user
            const [reports] = await db.execute('SELECT user_id FROM reports WHERE id = ?', [reportId]);
            const report = reports[0];
            
            if (!report || report.user_id !== req.session.userId) {
                res.status(403).json({ success: false, message: 'Unauthorized' });
            } else {
                await db.execute(
                    'UPDATE reports SET description = ?, date_time = ?, location = ?, involved_persons = ?, cause = ? WHERE id = ?',
                    [description, date_time, location, involved_persons, cause, reportId]
                );
                
                // Log update
                await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, `Updated report ${reportId}`]);
                res.json({ success: true, message: 'Report updated successfully' });
            }
        }
    } catch (error) {
        console.error('Update report error:', error);
        res.status(500).json({ success: false, message: 'Failed to update report' });
    }
});

app.put('/api/reports/:id/status', isAuthenticated, isAdmin, async (req, res) => {
    const { status } = req.body;
    const reportId = req.params.id;
    
    try {
        await db.execute('UPDATE reports SET status = ? WHERE id = ?', [status, reportId]);
        
        // Log status update
        await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, `Updated report ${reportId} status to ${status}`]);
        res.json({ success: true, message: 'Report updated successfully' });
    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({ success: false, message: 'Failed to update report' });
    }
});

app.delete('/api/reports/:id', isAuthenticated, async (req, res) => {
    const reportId = req.params.id;
    
    try {
        // Check if user owns the report or is admin
        if (req.session.role === 'admin') {
            await db.execute('DELETE FROM reports WHERE id = ?', [reportId]);
            
            // Log deletion
            await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, `Deleted report ${reportId}`]);
            res.json({ success: true, message: 'Report deleted successfully' });
        } else {
            // Check if report belongs to user
            const [reports] = await db.execute('SELECT user_id FROM reports WHERE id = ?', [reportId]);
            const report = reports[0];
            
            if (!report || report.user_id !== req.session.userId) {
                res.status(403).json({ success: false, message: 'Unauthorized' });
            } else {
                await db.execute('DELETE FROM reports WHERE id = ?', [reportId]);
                
                // Log deletion
                await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, `Deleted report ${reportId}`]);
                res.json({ success: true, message: 'Report deleted successfully' });
            }
        }
    } catch (error) {
        console.error('Delete report error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete report' });
    }
});

app.get('/api/residents', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const [residents] = await db.execute(
            'SELECT id, full_name, age, gender, username, last_login, contact_number, address FROM users WHERE role = "resident" ORDER BY created_at DESC'
        );
        res.json(residents);
    } catch (error) {
        console.error('Fetch residents error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch residents' });
    }
});

app.get('/api/logs', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const [logs] = await db.execute(`
            SELECT l.*, u.full_name, u.username 
            FROM logs l 
            JOIN users u ON l.user_id = u.id 
            ORDER BY l.timestamp DESC
        `);
        res.json(logs);
    } catch (error) {
        console.error('Fetch logs error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch logs' });
    }
});

app.get('/api/statistics', isAuthenticated, isAdmin, async (req, res) => {
    try {
        const [stats] = await db.execute(`
            SELECT 
                COUNT(*) as total_reports,
                COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_reports,
                COUNT(CASE WHEN status = 'ongoing' THEN 1 END) as ongoing_reports,
                COUNT(CASE WHEN status = 'resolved' THEN 1 END) as resolved_reports
            FROM reports
        `);
        res.json(stats[0]);
    } catch (error) {
        console.error('Fetch statistics error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
    }
});

app.post('/logout', async (req, res) => {
    if (req.session.userId) {
        try {
            // Log logout activity
            await db.execute('INSERT INTO logs (user_id, action) VALUES (?, ?)', [req.session.userId, 'Logout']);
        } catch (error) {
            console.error('Logout logging error:', error);
        }
    }
    
    req.session.destroy((err) => {
        if (err) {
            res.status(500).json({ success: false, message: 'Logout failed' });
        } else {
            res.json({ success: true, message: 'Logged out successfully' });
        }
    });
});

// Start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log('Database: MySQL');
        console.log('Default admin credentials: username=admin, password=admin123');
    });
}).catch(error => {
    console.error('Failed to start server:', error);
    process.exit(1);
});
