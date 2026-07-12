const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const fs = require('fs'); // 📂 Built-in File System module
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Create connection configuration matching XAMPP MariaDB
const dbConfig = {
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'placement_db',
    port: 3306
};

// 📝 HELPER FUNCTION TO SAVE INPUTS TO A LOCAL TXT FILE
const logToFile = (logMessage) => {
    const logFilePath = path.join(__dirname, 'placement_logs.txt');
    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const formattedEntry = `[${timestamp}] ${logMessage}\n`;

    // Append the text cleanly to the file (creates file if it doesn't exist)
    fs.appendFile(logFilePath, formattedEntry, (err) => {
        if (err) console.error("❌ Failed to write to backup text file:", err);
    });
};

// 🚀 CORE ANALYTICS FETCH ROUTE
app.get('/api/analytics/eligible-students', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        const query = `
            SELECT DISTINCT
                s.student_id,
                CONCAT(s.first_name, ' ', s.last_name) AS student_name,
                s.email,
                ar.current_cgpa,
                ar.active_backlogs,
                pd.company_name,
                pd.job_role,
                pd.package_lpa
            FROM Students s
            INNER JOIN Academic_Records ar ON s.student_id = ar.student_id
            INNER JOIN Eligibility_Criteria ec ON ar.current_cgpa >= ec.min_cgpa AND ar.active_backlogs <= ec.max_active_backlogs
            INNER JOIN Placement_Drives pd ON ec.drive_id = pd.drive_id;
        `;
        const [rows] = await connection.execute(query);
        res.json({ success: true, count: rows.length, data: rows });
    } catch (error) {
        console.error("⛔ FETCH ERROR:", error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (connection) await connection.end();
    }
});

// ➕ ADD PLACEMENT DRIVE ROUTE
app.post('/api/analytics/add-drive', async (req, res) => {
    let connection;
    try {
        const { company_name, job_role } = req.body;
        const package_lpa = parseFloat(req.body.package_lpa);
        const min_cgpa = parseFloat(req.body.min_cgpa);
        const max_active_backlogs = parseInt(req.body.max_active_backlogs);

        connection = await mysql.createConnection(dbConfig);

        const driveQuery = `INSERT INTO Placement_Drives (company_name, job_role, package_lpa) VALUES (?, ?, ?)`;
        const [driveResult] = await connection.execute(driveQuery, [company_name, job_role, package_lpa]);
        
        const newDriveId = driveResult.insertId;

        const criteriaQuery = `INSERT INTO Eligibility_Criteria (drive_id, min_cgpa, max_active_backlogs) VALUES (?, ?, ?)`;
        await connection.execute(criteriaQuery, [newDriveId, min_cgpa, max_active_backlogs]);

        // 💾 WRITE TO BACKUP TXT FILE
        logToFile(`[NEW DRIVE] Published: ${company_name} | Role: ${job_role} | Package: ${package_lpa} LPA | Min CGPA: ${min_cgpa} | Max Backlogs: ${max_active_backlogs}`);

        res.json({ success: true, message: "Drive created!" });
    } catch (error) {
        console.error("⛔ INSERT DRIVE ERROR:", error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (connection) await connection.end();
    }
});

// 👤 REGISTER STUDENT ROUTE
app.post('/api/analytics/add-student', async (req, res) => {
    let connection;
    try {
        const { roll_number, first_name, last_name, email } = req.body;
        const current_cgpa = parseFloat(req.body.current_cgpa);
        const active_backlogs = parseInt(req.body.active_backlogs);

        connection = await mysql.createConnection(dbConfig);

        const studentQuery = `INSERT INTO Students (roll_number, first_name, last_name, email) VALUES (?, ?, ?, ?)`;
        const [studentResult] = await connection.execute(studentQuery, [roll_number, first_name, last_name, email]);
        
        const newStudentId = studentResult.insertId;

        const academicQuery = `INSERT INTO Academic_Records (student_id, current_cgpa, active_backlogs) VALUES (?, ?, ?)`;
        await connection.execute(academicQuery, [newStudentId, current_cgpa, active_backlogs]);

        // 💾 WRITE TO BACKUP TXT FILE
        logToFile(`[NEW CANDIDATE] Enrolled: ${first_name} ${last_name} | Roll: ${roll_number} | Email: ${email} | CGPA: ${current_cgpa} | Backlogs: ${active_backlogs}`);

        res.json({ success: true, message: "Student registered!" });
    } catch (error) {
        console.error("⛔ INSERT STUDENT ERROR:", error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (connection) await connection.end();
    }
});

// 🛑 ADMINISTRATIVE ROUTE TO RESET DATABASE TABLES CLEANLY
app.post('/api/analytics/reset-database', async (req, res) => {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        await connection.execute('SET FOREIGN_KEY_CHECKS = 0');
        await connection.execute('TRUNCATE TABLE Eligibility_Criteria');
        await connection.execute('TRUNCATE TABLE Placement_Drives');
        await connection.execute('TRUNCATE TABLE Academic_Records');
        await connection.execute('TRUNCATE TABLE Students');
        await connection.execute('SET FOREIGN_KEY_CHECKS = 1');

        // 💾 WRITE TO BACKUP TXT FILE
        logToFile(`[HARD RESET] System Administrator initiated global database truncation.`);

        res.json({ success: true, message: "Database reset cleanly!" });
    } catch (error) {
        console.error("⛔ RESET ERROR:", error.message);
        res.status(500).json({ success: false, error: error.message });
    } finally {
        if (connection) await connection.end();
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Backend API actively listening on port ${PORT}`);
});