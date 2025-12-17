const mongoose = require("mongoose");
const { Schema } = mongoose;

// Capitalize each word safely
function capitalProduct(text) {
    if (!text) return text;
    return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

// Counter schema for sequential product reference
const CounterSchema = new Schema({
    name: { type: String, required: true, unique: true },
    seq: { type: Number, default: 0 },
});

const Counter = mongoose.model("Counter", CounterSchema);

async function getNextSequence(name) {
    const counter = await Counter.findOneAndUpdate(
        { name },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
    );
    return counter.seq;
}

// Product schema
const ProduitSchema = new Schema(
    {
        prod_reference: { type: String, unique: true },

        nom_produit: { type: String, set: capitalProduct, required: true },

        categorie: { type: String, set: capitalProduct, required: true },

        prix: { type: Number, min: [0, "Price cannot be negative"], required: true },

        quantity: { type: Number, min: [0, "Quantity cannot be negative"], default: 0 },

        codebar: {
            type: String,
            validate: {
                validator: (v) => !v || /^\d{8,13}$/.test(v),
                message: "Barcode must be between 8 and 13 digits",
            },
        },

        description: { type: String },

        marque: { type: String, set: capitalProduct },

        user_matricule: {type: String,},
        isactive: { type: Boolean, default: true },
        prod_pictures: { type: [String], default: [] }, // Array of image URLs or file paths
    },
    { timestamps: true }
);

// Auto-generate sequential prod_reference
ProduitSchema.pre("save", async function (next) {
    if (!this.prod_reference) {
        const seqNumber = await getNextSequence("product");
        this.prod_reference = `PRD-${seqNumber.toString().padStart(7, "0")}`;
    }
    next();
});

module.exports = mongoose.model("Produit", ProduitSchema);
