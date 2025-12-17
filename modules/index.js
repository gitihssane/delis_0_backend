const employeesRoutes = require('./employee');
const clientsRoutes = require('./client');

module.exports = {
    '/employee': employeesRoutes,
    '/client': clientsRoutes,
};


