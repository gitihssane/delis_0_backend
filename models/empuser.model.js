const mongoose = require('mongoose');

const EmpuserSchema = new mongoose.Schema({
    matricule: { type: String, unique: true },
    password: { type: String },
    role: { type: String },
    isactive: { type: Boolean, default: true },
}, {
    timestamps: true,
});

module.exports = mongoose.model('Empuser', EmpuserSchema);
