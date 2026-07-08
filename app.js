const express = require('express');
const mysql = require('mysql2');
const app = express();
 
// Create MySQL connection
const connection = mysql.createConnection({
 host: 'localhost',
 user: 'root',
 password: 'Zoey12345!',
 database: 'c237_studentlistapp'
});
 
connection.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});
 
// Set up view engine
app.set('view engine', 'ejs');
 
// Enable static files
app.use(express.static('public'));

// Enable form processing
app.use(express.urlencoded({
    extended: false
}));
 
// 1. ROUTE: Home Page (View All Students)
app.get('/', (req, res) => {
    const sql = 'SELECT * FROM student';
    connection.query(sql, (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving student data');
        }
        // Sends data as 'entries' to match index.ejs exactly
        res.render('index', { entries: results });
    });
});

// 2. ROUTE: View Single Student Details
app.get('/student/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'SELECT * FROM student WHERE studentId = ?';
    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Database query error:', error.message);
            return res.send('Error Retrieving student by ID');
        }
        if (results.length > 0) {
            res.render('student', { student: results[0] });
        } else {
            res.send('Student not found');
        }
    });
});

// 3. ROUTE: Show Add Student Form Page
app.get('/addStudent', (req, res) => {
    res.render('addStudent');
});

// 4. ROUTE: Process Add Student Form Submission (POST)
app.post('/addStudent', (req, res) => {
    const { name, dob, contact, image } = req.body; 
    const sql = 'INSERT INTO student (name, dob, contact, image) VALUES (?, ?, ?, ?)'; 
    
    connection.query(sql, [name, dob, contact, image], (error, results) => {
        if (error) { 
            console.error("Error adding student:", error);
            res.send('Error adding student');
        } else {
            res.redirect('/');
        }
    });
});


app.get('/editStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'SELECT * FROM student WHERE studentId = ?';

    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Error retrieving student:', error);
            return res.send('Error retrieving student');
        }
        if (results.length > 0) {
            res.render('editStudent', { student: results[0] });
        } else {
            res.send('Student not found');
        }
    });
});

app.post('/editStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const { name, dob, contact, image } = req.body;
    const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?';

    connection.query(sql, [name, dob, contact, image, studentId], (error, results) => {
        if (error) {
            console.error('Error updating student:', error);
            return res.send('Error updating student');
        }
        res.redirect('/');
    });
});

app.get('/deleteStudent/:id', (req, res) => {
    const studentId = req.params.id;
    const sql = 'DELETE FROM student WHERE studentId = ?';

    connection.query(sql, [studentId], (error, results) => {
        if (error) {
            console.error('Error deleting student:', error);
            return res.send('Error deleting student');
        }
        res.redirect('/');
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));