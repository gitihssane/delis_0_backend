const mongoose = require('mongoose');

const CliUserSchema = new mongoose.Schema({
    email: { 
        type: String, 
        unique: true, 
        required: true, 
        match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ 
    },
    password: { type: String, required: true },
    isactive: { type: Boolean, default: true },
    verificationcode: { type: String, default: null } // for password reset
}, {
    timestamps: true,
});

module.exports = mongoose.model('CliUser', CliUserSchema);
