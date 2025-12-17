const express = require('express');
const router = express.Router();
const Categorie = require('../models/categorie.model');

//Get all active Categories
router.get('/', async (req, res) => {
    try {
        const categories = await Categorie.find({ isactive: true });
        return res.status(200).json({ code: 0, result: categories });
    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

//Get Category by ID
router.get('/:id', async (req, res) => {
    try {
        const Categorie = await Categorie.findById(req.params.id);

        if (!categorie || !categorie.isactive) {
            return res.status(404).json({ code: 1, result: 'Categorie not found' });
        }

        return res.status(200).json({ code: 0, result: categorie });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

//Create Category
router.post('/:user_matricule', async (req, res) => {   
    try {
        let { name, description } = req.body;

        if (!name) {
            return res.status(400).json({ code: 1, result: "Name is required" });
        }

        // Convert name to uppercase for consistent check
        const upperName = name.toUpperCase();

        // Check if exists (case-insensitive)
        const exists = await Categorie.findOne({ name: { $regex: `^${upperName}$`, $options: 'i' } });

        if (exists) {
            if (exists.isactive) {
                return res.status(400).json({ code: 1, result: "Categorie already exists" });
            }

            // Reactivate inactive category
            exists.isactive = true;
            exists.name = upperName; // normalize name to uppercase
            await exists.save();
            return res.status(200).json({ code: 0, result: exists });
        }

        // Create new category with uppercase name
        const categorie = await Categorie.create({ name: upperName, description, isactive: true });

        return res.status(201).json({ code: 0, result: categorie });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

//Update Category
router.put('/:id', async (req, res) => {
    try {
        const categorie = await Categorie.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!categorie) {
            return res.status(404).json({ code: 1, result: "Categorie not found" });
        }

        return res.status(200).json({ code: 0, result: categorie });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

//Soft delete Category
router.put('/delete/:id', async (req, res) => {
    try {
        const categorie = await Categorie.findById(req.params.id);

        if (!categorie) {
            return res.status(404).json({ code: 1, result: "Categorie not found" });
        }

        categorie.isactive = false;
        await categorie.save();

        return res.status(200).json({ code: 0, result: categorie });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
});

module.exports = router;
