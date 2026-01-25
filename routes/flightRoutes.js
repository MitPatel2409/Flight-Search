// flightRoutes.js: Router definition for flight search pages and API endpoints.

const express = require('express');
const flightController = require('../controllers/flightController');
const router = express.Router();

// Route to render the main search page (homepage).
router.get('/', flightController.showSearchPage);

// Route to handle search form submission and display flight results.
router.get('/results', flightController.showResults);

// API endpoint returning JSON data for airport autocomplete functionality.
router.get('/api/airports', flightController.getAirports);

module.exports = router;