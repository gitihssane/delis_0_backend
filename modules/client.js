const express = require('express');
const router = express.Router();
const Client = require('../models/client.model');

// ========================
// GET ALL ACTIVE CLIENTS
// ========================
router.get('/', async (req, res) => {
    try {
        const clients = await Client.find({ isactive: true });
        return res.status(200).json({ code: 0, result: clients });
    } catch (error) {
        return res.status(500).json({ code: 1, result: 'Internal Server Error' });
    }
});

// ========================
// GET ONE CLIENT BY ID
// ========================
router.get('/:id', async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);

        if (!client || !client.isactive) {
            return res.status(404).json({ code: 1, result: 'Client not found' });
        }

        return res.status(200).json({ code: 0, result: client });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// CREATE CLIENT
// ========================
router.post('/', async (req, res) => {
    const {
        matricule,
        fullname,
        secteur,
        phonenumber,
        ville,
        raison_social,
        identifiant_fiscal,
        registre_commerce,
        ice,
        address,
        cin,
        patente,
        type_client,
        user_matricule
    } = req.body;

    try {
        // Fullname required (only required field)
        if (!fullname) {
            return res.status(400).json({ code: 1, result: 'Full name required' });
        }

        // =======================
        // CHECK: MATRICULE EXISTING
        // =======================
        const existingClient = await Client.findOne({ matricule });

        if (existingClient) {
            if (existingClient.isactive) {
                return res.status(400).json({ code: 1, result: 'Client already exists' });
            }

            // Restore inactive client
            existingClient.isactive = true;
            await existingClient.save();
            return res.status(200).json({ code: 0, result: existingClient });
        }

        // ================================
        // CHECK IF ICE EXISTS
        // ================================
        if (ice) {
            const existsICE = await Client.findOne({ ice, isactive: true });
            if (existsICE) {
                return res.status(400).json({
                    code: 1,
                    result: "ICE already exists"
                });
            }
        }

        // ================================
        // CHECK IF IDENTIFIANT FISCAL EXISTS
        // ================================
        if (identifiant_fiscal) {
            const existsIF = await Client.findOne({ identifiant_fiscal, isactive: true });
            if (existsIF) {
                return res.status(400).json({
                    code: 1,
                    result: "Identifiant fiscal already exists"
                });
            }
        }

        // ================================
        // CHECK IF REGISTRE COMMERCE EXISTS IN SAME CITY
        // ================================
        if (registre_commerce && ville) {
            const existsRC = await Client.findOne({
                registre_commerce,
                ville,
                isactive: true
            });
            if (existsRC) {
                return res.status(400).json({
                    code: 1,
                    result: "Registre de commerce already exists in this city"
                });
            }
        }

        // ================================
        // CHECK IF PATENTE EXISTS IN SAME CITY
        // ================================
        if (patente && ville) {
            const existsPatente = await Client.findOne({
                patente,
                ville,
                isactive: true
            });
            if (existsPatente) {
                return res.status(400).json({
                    code: 1,
                    result: "Patente already exists in this city"
                });
            }
        }

        // ================================
        // CREATE NEW CLIENT
        // ================================
        const newClient = await Client.create({
            matricule,
            fullname,
            secteur,
            phonenumber,
            ville,
            raison_social,
            identifiant_fiscal,
            registre_commerce,
            ice,
            address,
            cin,
            patente,
            type_client,
            user_matricule,
            isactive: true
        });

        return res.status(201).json({ code: 0, result: newClient });

    } catch (error) {
        console.error("Error creating client:", error);
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// UPDATE CLIENT BY ID
// ========================
router.put('/:id', async (req, res) => {
    try {
        const client_id = req.params.id;

        const client = await Client.findByIdAndUpdate(
            client_id,
            req.body,
            { new: true }
        );

        if (!client) {
            return res.status(404).json({ code: 1, result: 'Client not found' });
        }

        return res.status(200).json({ code: 0, result: client });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// SOFT DELETE CLIENT
// ========================
router.put('/delete/:id', async (req, res) => {
    try {
        const client = await Client.findById(req.params.id);

        if (!client) {
            return res.status(404).json({ code: 1, result: 'Client not found' });
        }

        client.isactive = false;
        await client.save();

        return res.status(200).json({ code: 0, result: client });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

module.exports = router;
