const { encrypt, decrypt } = require('./utils/encryption');
const request = require('supertest');
const express = require('express');
const bodyParser = require('body-parser');
const appointmentRoutes = require('./routes/appointments');

const app = express();
app.use(bodyParser.json());
app.use('/api/appointments', appointmentRoutes);

async function runVerification() {
    console.log('--- Starting Verification ---\n');

    // 1. Test Encryption
    console.log('1. Testing Encryption/Decryption...');
    const originalText = 'Patient Diagnosis: Hypertension';
    try {
        const encrypted = encrypt(originalText);
        console.log('Encrypted:', encrypted);
        const decrypted = decrypt(encrypted);
        console.log('Decrypted:', decrypted);

        if (originalText === decrypted) {
            console.log('✅ Encryption test passed.\n');
        } else {
            console.error('❌ Encryption test failed.\n');
        }
    } catch (e) {
        console.error('❌ Encryption error:', e.message, '\n');
    }

    // 2. Test Appointment Booking
    console.log('2. Testing Appointment Booking...');

    // Booking 1
    const apt1 = {
        doctorId: 1,
        startTime: '2023-10-27T10:00:00Z',
        endTime: '2023-10-27T11:00:00Z'
    };

    const res1 = await request(app)
        .post('/api/appointments')
        .send(apt1);

    if (res1.status === 201) {
        console.log('✅ First appointment booked successfully.');
    } else {
        console.error('❌ Failed to book first appointment:', res1.body);
    }

    // Booking 2 (Conflict)
    const apt2 = {
        doctorId: 1,
        startTime: '2023-10-27T10:30:00Z', // Overlaps
        endTime: '2023-10-27T11:30:00Z'
    };

    const res2 = await request(app)
        .post('/api/appointments')
        .send(apt2);

    if (res2.status === 409) {
        console.log('✅ Conflicting appointment blocked successfully (409 Conflict returned).');
    } else {
        console.error('❌ Failed to block conflicting appointment. Status:', res2.status);
    }

    console.log('\n--- Verification Complete ---');
}

runVerification();
