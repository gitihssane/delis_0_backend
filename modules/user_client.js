const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/cliuser.model');
const Client = require('../models/client.model');
const jwtSecret = process.env.JWT_SECRET;

// -------------------- LOGIN --------------------
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis.' });

        // Check user
        const user = await User.findOne({ email, isactive: true });
        if (!user) return res.status(401).json({ message: 'Utilisateur non trouvé ou supprimé.' });

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) return res.status(401).json({ message: 'Email ou mot de passe invalide.' });

        user.verificationcode = null;
        await user.save();

        const token = jwt.sign({ email: user.email }, jwtSecret, { expiresIn: '1h' });

        // Optionally return client info
        const client = await Client.findOne({ email });

        res.json({ token, email: user.email, client });
    } catch (err) {
        res.status(500).json({ message: 'Erreur interne du serveur' });
    }
});

// -------------------- LOGOUT --------------------
router.post('/logout', async (req, res) => {
    const { email } = req.body;
    try {
        res.json({ message: 'Logout successful' });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// -------------------- GET USER INFO --------------------
router.get('/userinfo/:email', async (req, res) => {
    try {
        const { email } = req.params;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const client = await Client.findOne({ email });

        res.json({ user, client });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// -------------------- UPDATE PASSWORD --------------------
router.put('/updatepassword/:email', async (req, res) => {
    const { email } = req.params;
    const { oldPassword, newPassword, verificationcode } = req.body;

    try {
        const user = await User.findOne({ email, isactive: true });
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (verificationcode && verificationcode !== user.verificationcode) {
            return res.status(401).json({ message: 'Invalid verification code' });
        }

        if (oldPassword) {
            const passwordMatch = await bcrypt.compare(oldPassword, user.password);
            if (!passwordMatch) return res.status(401).json({ message: 'Incorrect old password' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedNewPassword;
        user.verificationcode = null;
        await user.save();

        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

// -------------------- REQUEST PASSWORD RESET --------------------
router.post('/requestreset', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email, isactive: true });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const code = Math.floor(100000 + Math.random() * 900000).toString();
        user.verificationcode = code;
        await user.save();

        // TODO: send code via email
        res.json({ message: 'Verification code generated', code });
    } catch (err) {
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;
