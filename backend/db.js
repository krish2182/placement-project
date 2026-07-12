const mysql = require('mysql2');
const dotenv = require('dotenv');

dotenv.config();

// Create a pool connection for better performance and resource reuse
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Export the promise-based wrapper so we can use async/await
const db = pool.promise();

console.log("MySQL Database Connection Pool Established.");

module.exports = db;