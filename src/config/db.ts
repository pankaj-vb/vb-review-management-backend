import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'admin',
  password: process.env.DB_PASS || 'admin',
  database: process.env.DB_NAME || 'vb_feedback_db',
  dateStrings: true
});

connection.connect((err) => {
  if (err) {
    console.log(`DB Connection http://${process.env.DB_HOST}:${process.env.DB_USER}:${process.env.DB_NAME}`);
    console.error('Database connection failed:', err.stack);
    return;
  }
  console.log('Connected to MySQL database.');
});

export default connection;
