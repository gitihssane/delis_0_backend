const express = require('express');
const router = express.Router();
const Secteur = require('../models/secteur.model');

// ========================
// GET ALL SECTEURS
// ========================
router.get('/', async (req, res) => {
    try {
        const secteurs = await Secteur.find({ isactive: true });
        return res.status(200).json({ code: 0, result: secteurs });
    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// GET ONE SECTEUR
// ========================
router.get('/:id', async (req, res) => {
    try {
        const secteur = await Secteur.findById(req.params.id);

        if (!secteur || !secteur.isactive) {
            return res.status(404).json({ code: 1, result: 'Secteur not found' });
        }

        return res.status(200).json({ code: 0, result: secteur });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// CREATE SECTEUR
// ========================
router.post('/', async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ code: 1, result: "Name is required" });
        }

        const exists = await Secteur.findOne({ name });

        if (exists) {
            if (exists.isactive) {
                return res.status(400).json({ code: 1, result: "Secteur already exists" });
            }

            exists.isactive = true;
            await exists.save();
            return res.status(200).json({ code: 0, result: exists });
        }

        const secteur = await Secteur.create({ name, description, isactive: true });

        return res.status(201).json({ code: 0, result: secteur });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// UPDATE SECTEUR
// ========================
router.put('/:id', async (req, res) => {
    try {
        const secteur = await Secteur.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!secteur) {
            return res.status(404).json({ code: 1, result: "Secteur not found" });
        }

        return res.status(200).json({ code: 0, result: secteur });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

// ========================
// SOFT DELETE
// ========================
router.put('/delete/:id', async (req, res) => {
    try {
        const secteur = await Secteur.findById(req.params.id);

        if (!secteur) {
            return res.status(404).json({ code: 1, result: "Secteur not found" });
        }

        secteur.isactive = false;
        await secteur.save();

        return res.status(200).json({ code: 0, result: secteur });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

module.exports = router;
