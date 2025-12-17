const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/empuser.model');
const History = require('../models/history.model'); // Assuming you have a History model
const Employee = require('../models/employee.model');
const jwtSecret = process.env.JWT_SECRET;

// User login
router.post('/login', async (req, res) => {
    const { body } = req;

    try {
        const { matricule, password } = body;

        if (!matricule || !password) {
            return res.status(400).json({ message: 'Matricule et mot de passe requis.' });
        }

        // Check if employee exists and is not deleted
        const employee = await Employee.findOne({ matricule, deleted: false });
        if (!employee) {
            return res.status(401).json({ message: 'Aucun employé trouvé' });
        }

        // Check if user exists and is not deleted
        const user = await User.findOne({ matricule, deleted: false });
        if (!user) {
            return res.status(401).json({ message: 'Utilisateur non trouvé ou supprimé.' });
        }

        // Ensure employee grade matches user role
        if (employee.grade !== user.role) {
            return res.status(401).json({ message: 'Personne non autorisée' });
        }

        // Verify password
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Matricule ou mot de passe invalide.' });
        }

        // Clear any previous verification code
        user.verificationcode = null;
        await user.save();

        // Generate JWT token
        const token = jwt.sign({ matricule: user.matricule }, jwtSecret, { expiresIn: '1h' });

        // Save login history
        await History.create({
            matricule: user.matricule,
            action: 'login',
            date: new Date()
        });

        // Respond with token and user info
        res.json({ token, role: user.role, matricule: user.matricule });

    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ message: 'Erreur interne du serveur' });
    }
});

// User Logout
router.post('/logout', async (req, res) => {
    const { matricule } = req.body; // Extract matricule from the request body
    try {
        // Log the logout action in the history
        await History.create({
            matricule,
            action: 'logout',
            date: new Date() // Record the current date and time
        });

        res.json({ message: 'Logout successful' });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Get User info
router.get('/userinfo/:matricule', async (req, res) => {
    const { matricule } = req.params;

    try {
        const user = await User.findOne({ matricule });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// Change User password
router.put('/updatepassword/:matricule', async (req, res) => {
    const { matricule } = req.params;
    const { oldPassword, newPassword } = req.body;

    try {
        const user = await User.findOne({ matricule, deleted: false });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const passwordMatch = await bcrypt.compare(oldPassword, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ message: 'Incorrect old password' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedNewPassword;
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;
