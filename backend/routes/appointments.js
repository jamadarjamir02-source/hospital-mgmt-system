const express = require('express');
const router = express.Router();
// const pool = require('../db'); // Assuming db connection is exported from a module
// const { verifyToken } = require('../middleware/auth');

// Mock Database for demonstration without running DB
const appointments = [];

// Helper to check for overlaps
const checkOverlap = (doctorId, startTime, endTime) => {
    // defined start/end times
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    return appointments.some(apt => {
        if (apt.doctorId !== doctorId) return false;
        const aptStart = new Date(apt.startTime).getTime();
        const aptEnd = new Date(apt.endTime).getTime();

        return (start < aptEnd && end > aptStart);
    });
};

// Create Appointment
router.post('/', (req, res) => {
    // In real app: verifyToken middleware would populate req.user
    const { doctorId, patientId, startTime, endTime } = req.body;

    if (!doctorId || !startTime || !endTime) {
        return res.status(400).json({ message: 'Missing required fields' });
    }

    if (checkOverlap(doctorId, startTime, endTime)) {
        return res.status(409).json({ message: 'Doctor is already booked for this time slot.' });
    }

    // Mock saving to DB
    const newAppointment = {
        id: appointments.length + 1,
        doctorId,
        patientId: patientId || 1, // Defaulting for demo
        startTime,
        endTime,
        status: 'scheduled'
    };
    appointments.push(newAppointment);

    res.status(201).json({ message: 'Appointment booked successfully', appointment: newAppointment });
});

module.exports = router;
