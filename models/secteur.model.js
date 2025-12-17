const mongoose = require('mongoose');

const SecteurSchema = new mongoose.Schema({
    name: { type: String, trim: true },
    description: { type: String, trim: true },
    isactive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Secteur', SecteurSchema);
