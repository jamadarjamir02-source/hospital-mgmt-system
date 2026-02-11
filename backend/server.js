require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '../frontend')));

// Database Connection (Mock/Placeholder for now)
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

// Test DB Connection
/*
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Error acquiring client', err.stack);
    }
    console.log('Connected to PostgreSQL database');
    release();
});
*/

// API Routes (Placeholders)
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Hospital Management System API is running' });
});

// Authentication Routes
app.post('/api/auth/login', (req, res) => {
    // TODO: Implement JWT login logic
    res.json({ message: 'Login endpoint' });
});

// Doctor Routes
app.get('/api/doctors', (req, res) => {
    // TODO: Fetch doctors from DB
    res.json([
        {
            id: 1,
            name: 'Dr. Riyaj Jamadar',
            specialty: 'Cardiology',
            rating: 4.9,
            experience: '12+ Years',
            available: true,
            image: '/images/doctor_portrait_male.png'
        },
        {
            id: 2,
            name: 'Dr. Yasin',
            specialty: 'Pediatrics',
            rating: 4.8,
            experience: '8+ Years',
            available: true,
            image: '/images/doctor_portrait_female.png'
        }
    ]);
});


// Routes
const appointmentRoutes = require('./routes/appointments');
app.use('/api/appointments', appointmentRoutes);

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Fallback to index.html for any other route (SPA support if we were using a framework, helpful here too)

app.use((req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});