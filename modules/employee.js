const express = require('express');
const router = express.Router();
const Employee = require('../models/employee.model');

//Admin
router.get('/', async (req, res) => {
    try {
        const employees = await Employee.find({ isactive: true });
        return res.status(200).json({ code: 0, result: employees });
    } catch (error) {
        return res.status(500).json({ code: 1, result: 'Internal Server Error' });
    }
});

function generateMatricule() {
    // Generate a random two-letter prefix from uppercase letters
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randomPrefix = letters.charAt(Math.floor(Math.random() * letters.length)) +
        letters.charAt(Math.floor(Math.random() * letters.length));

    const randomNumbers = Math.floor(1000 + Math.random() * 9000).toString(); // Generates a random 4-digit number
    return `${randomPrefix}${randomNumbers}`;
};

// Create Employee
router.post('/', async (req, res) => {
    const { body } = req;
    try {
        const {
            matricule,
            fullname,
            grade,
            phonenumber,
            cin,
            address,
        } = body;

        // Validation minimale
        if (!fullname) {
            return res.status(400).json({ code: 1, result: 'Full name required' });
        }
        const existingEmp = await Employee.findOne({ matricule });

        if (existingEmp) {
            // Si actif → erreur
            if (existingEmp.isactive) {
                return res.status(400).json({ code: 1, result: 'Le matricule existe déjà' });
            }

            // Sinon : restaurer l’employé
            existingEmp.isactive = true;
            await existingEmp.save();

            return res.status(200).json({ code: 0, result: existingEmp });
        }

        // Si pas de matricule → générer automatiquement
        const newMatricule = generateMatricule();

        // Création de l’employé
        const employee = await Employee.create({
            fullname,
            grade,
            phonenumber,
            cin,
            address,
            matricule: newMatricule,
            isactive: true
        });

        return res.status(201).json({ code: 0, result: employee });

    } catch (error) {
        console.error("Error creating employee:", error);
        return res.status(500).json({ code: 1, result: error.message });
    }
});

//Update Employee
router.put('/:id', async (req, res) => {
    const { body } = req;
    try {
        const employee_id = req.params.id;
        const employee = await Employee.findByIdAndUpdate(
            employee_id, body, { new: true }
        );
        if (!employee) {
            return res.status(404).json({ code: 1, result: 'doesnt exist' });
        }

        return res.status(200).json({ code: 0, result: employee });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
})

router.put('/delete/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ code: 1, result: 'doesnt exist' });
        }

        employee.isactive = false;
        await employee.save();
        return res.status(200).json({ code: 0, result: employee });

    } catch (error) {
        return res.status(500).json({ code: 1, result: error.message });
    }
})

module.exports = router;