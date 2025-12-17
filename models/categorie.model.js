const mongoose = require('mongoose');

const CategorieSchema = new mongoose.Schema({
    name: { type: String, trim: true },
    description: { type: String, trim: true },
    isactive: { type: Boolean, default: true },
    user_matricule: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Categorie', CategorieSchema);
