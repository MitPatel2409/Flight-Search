// server.js: Main application entry point handling server configuration, middleware setup, and route mounting.

require('dotenv').config();
const express = require('express');
const path = require('path');
const flightRoutes = require('./routes/flightRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
// Configures EJS as the template engine to render dynamic HTML pages.
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
// Enables parsing of URL-encoded and JSON request bodies and serves static assets.
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Routes
// Mounts the flight-related routes to handle incoming requests.
app.use('/', flightRoutes);

// Error handling
// Global middleware to catch server errors and render a user-friendly error page.
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { 
    error: err.message || 'Something went wrong!' 
  });
});

// Starts the server and listens for connections on the defined port.
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});