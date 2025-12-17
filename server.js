require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('Connected to Database');

        try {
            // Load routes
            const modRoutes = require('./modules');
            Object.entries(modRoutes).forEach(([suffix, handlers]) => {
                console.log(`${suffix} routes loaded!`);
                app.use(suffix, handlers);
            });
            // Default route (Login page)
            app.get('/', (req, res) => {
                res.send('Hello Bitch');
            });
            // Start the server
            const PORT = process.env.PORT;
            const SERVER = process.env.SERVER || '0.0.0.0';
            app.listen(PORT, SERVER, () => {
                console.log('Starting the server');
                console.log(`Server is running on port ${PORT}`);
            });

        } catch (error) {
            console.error('Error:', error.message);
            process.exit(1); // Exit the process with an error code
        }
    })
    .catch(error => {
        console.error('Error connecting to MongoDB:', error.message);
        process.exit(1); // Exit the process with an error code
    });