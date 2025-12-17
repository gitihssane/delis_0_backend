const mongoose = require('mongoose');

//Function to Capitalize name
function capitalname(name) {
    return name.replace(/\b\w/g, char => char.toUpperCase());
}

// Function to generate a new matricule
function generateMatricule() {
    // Generate: a random two-letter prefix from uppercase letters
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const randomPrefix = letters.charAt(Math.floor(Math.random() * letters.length)) +
        letters.charAt(Math.floor(Math.random() * letters.length));

    const randomNumbers = Math.floor(1000 + Math.random() * 9000).toString(); // Generates a random 4-digit number
    return `${randomPrefix}${randomNumbers}`;
}

const EmployeeSchema = new mongoose.Schema({
    matricule: {
        type: String,
        unique: true,
        validate: {
            validator: function (v) {
                return /^[A-Z]{2}\d{4}$/.test(v); // Validate format AA8888
            },
            message: 'Matricule must be in the format AA8888.'
        }
    },
    fullname: { type: String, set: capitalname },
    grade: { type: String },
    phonenumber: {
        type: String, 
        match: [/^\+\d{10,15}$/, 'Phone number must start with "+" and contain 10 to 15 digits.']
    },
    cin: {
        type: String,
        match: [/^[A-Z]{1,2}\d{5,6}$/, 'CIN must contain 1 or 2 uppercase letters followed by 5 or 6 digits.'],
    },
    address: { type: String },
    user_matricule: { type: String, },
    isactive: { type: Boolean, default: true },
}, {
    timestamps: true,
});

// Pre-save hook to check matricule format (save matricule auto)
EmployeeSchema.pre('save', function () {
    if (this.matricule && !/^[A-Z]{2}\d{4}$/.test(this.matricule)) {
        this.matricule = generateMatricule();
    }
});

module.exports = mongoose.model('Employee', EmployeeSchema);