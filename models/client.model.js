const mongoose = require('mongoose');
const { Schema } = mongoose;

// Function to capitalize each word
function capitalname(name) {
    return name.replace(/\b\w/g, char => char.toUpperCase());
}

// Function to generate a new matricule
function generateMatricule() {
    const randomNumbers = Math.floor(100000 + Math.random() * 900000).toString();
    return `CIL-${randomNumbers}`;
}


const ClientSchema = new Schema(
    {
        matricule: {
            type: String,
            unique: true,
            validate: {
                validator: function (v) {
                    return /^CIL-\d{6}$/.test(v);
                },
                message: "Matricule must be in format AAA123456.",
            },
        },
        email: {
            type: String,
            required: [true, "Email is required."],
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address."]
        },
        type_client: {
            type: String,
            enum: ["physique", "moral"]
        },
        fullname: { type: String, set: capitalname },
        secteur: { type: String },
        phonenumber: {
            type: String,
            match: [/^\+\d{10,15}$/, 'Phone number must start with "+" and contain 10 to 15 digits.']
        },

        ville: { type: String },

        denomination: {
            type: String,
            set: capitalname,
        },

        identifiant_fiscal: {
            type: String,
            validate: {
                validator: v => /^\d{7}$/.test(v),
                message: "Identifiant fiscal must contain exactly 7 numbers."
            }
        },

        registre_commerce: {
            type: String,
            validate: {
                validator: v => /^\d{4,8}$/.test(v),
                message: "Registre de commerce must contain between 4 and 8 numbers."
            }
        },

        ice: {
            type: String,
            validate: {
                validator: v => /^\d{10}$/.test(v),
                message: "ICE must contain exactly 10 numbers."
            }
        },

        cin: {
            type: String,
            match: [/^[A-Z]{1,2}\d{5,6}$/, 'CIN must contain 1 or 2 uppercase letters followed by 5 or 6 digits.'],
        },

        address: { type: String },
        user_matricule: { type: String },
        isactive: { type: Boolean, default: true },
    },
    {
        timestamps: true,
    }
);

// Pre-save hook to auto-fix matricule if incorrect
ClientSchema.pre('save', function () {
    if (!/^[A-Z]{2}\d{4}$/.test(this.matricule)) {
        this.matricule = generateMatricule();
    }
});

module.exports = mongoose.model('Client', ClientSchema);
