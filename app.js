const express = require('express');
const mysql = require('mysql2');
const app = express();
const multer = require('multer');

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images'); // Directory to save uploaded files
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname); // Keep original filename
  }
});

const upload = multer({ storage: storage });

 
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
app.post('/addStudent', upload.single('image'), (req, res) => {
    console.log('Body:', req.body);
    console.log('File:', req.file);

    const { name, dob, contact } = req.body;
    let image;
    if (req.file) {
        image = req.file.filename; // Save only the filename
    } else {
        image = null;
    }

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


// 5. ROUTE: Show Edit Student Form Page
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

// 6. ROUTE: Process Edit Student Form Submission (POST)
app.post('/editStudent/:id', upload.single('image'), (req, res) => {
    const studentId = req.params.id;
    const { name, dob, contact } = req.body;

    // Keep the existing image unless a new one is uploaded.
    // Requires a hidden input in editStudent.ejs:
    // <input type="hidden" name="currentImage" value="<%= student.image %>">
    let image = req.body.currentImage;
    if (req.file) {
        image = req.file.filename;
    }

    const sql = 'UPDATE student SET name = ?, dob = ?, contact = ?, image = ? WHERE studentId = ?';

    connection.query(sql, [name, dob, contact, image, studentId], (error, results) => {
        if (error) {
            console.error('Error updating student:', error);
            return res.send('Error updating student');
        }
        res.redirect('/');
    });
});

// 7. ROUTE: Delete Student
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