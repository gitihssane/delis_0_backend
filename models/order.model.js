const mongoose = require("mongoose");
const { Schema } = mongoose;

// Capitalize safely
function capitalOrder(text) {
    if (!text) return text;
    return text.replace(/\b\w/g, (char) => char.toUpperCase());
}

// Sequence generator for order reference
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

// OrderDetail schema
const OrderDetailSchema = new Schema({
    product_matricule: { type: String },

    nom_produit: { type: String, set: capitalOrder },

    quantite: { type: Number, min: [1, "Quantity must be at least 1"], required: true },

    prix_unitaire: { type: Number, min: [0, "Unit price cannot be negative"], required: true },

    total_ligne: { type: Number, min: [0, "Line total cannot be negative"] },
});

// Automatically calculate line total
OrderDetailSchema.pre("save", function () {
    if (this.quantite && this.prix_unitaire) {
        this.total_ligne = this.quantite * this.prix_unitaire;
    }
});

// Order schema
const OrderSchema = new Schema(
    {
        reference: { type: String, unique: true },

        client_matricule: { type: String },

        client_name: { type: String, set: capitalOrder },

        user_matricule: { type: String },

        status: {
            type: String,
            enum: ["En attente", "En cours", "Livre", "Annule"],
            default: "En attente",
        },

        date_commande: { type: Date, default: Date.now },

        total: { type: Number, min: [0, "Total TTC cannot be negative"] },

        details: {
            type: [OrderDetailSchema],
            validate: {
                validator: (v) => v.length > 0,
                message: "Order must contain at least one product",
            },
        },

        isactive: { type: Boolean, default: true },

        // bach 3rfna 7na ghadi idi commande liha direct
        ville: { type: String, set: capitalOrder },
        address: { type: String },
    },
    { timestamps: true }
);

// Auto-generate sequential reference and total_ttc
OrderSchema.pre("save", async function (next) {
    // Generate sequential reference if not set
    if (!this.reference) {
        const seqNumber = await getNextSequence("order");
        this.reference = `COM-${seqNumber.toString().padStart(7, "0")}`; // COM-0000001
    }

    // Calculate total_ttc from details
    if (this.details && this.details.length > 0) {
        this.total_ttc = this.details.reduce((sum, item) => sum + (item.total_ligne || 0), 0);
    }

    next();
});

module.exports = mongoose.model("Order", OrderSchema);
