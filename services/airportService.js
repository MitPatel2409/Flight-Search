// airportService.js : Service responsible for retrieving and searching airport data from the local dataset.

const airportCodes = require('../data/airportCodes.json');

exports.getAllAirports = () => {
  // Returns the complete list of available airports.
  return airportCodes;
};

exports.searchAirports = (query) => {
  // Returns a default subset if the search query is too short or empty.
  if (!query || query.length < 2) {
    return airportCodes.slice(0, 10);
  }

  const lowerQuery = query.toLowerCase();
  
  // Filters airports where the code, name, city, or country matches the query.
  return airportCodes
    .filter(airport => {
      return (
        airport.code.toLowerCase().includes(lowerQuery) ||
        airport.name.toLowerCase().includes(lowerQuery) ||
        airport.city.toLowerCase().includes(lowerQuery) ||
        airport.country.toLowerCase().includes(lowerQuery)
      );
    })
    .slice(0, 20); // Limits the result set to 20 items for performance.
};

exports.getAirportByCode = (code) => {
  // Finds a specific airport object by its IATA code; returns a fallback object if not found.
  return airportCodes.find(airport => 
    airport.code.toUpperCase() === code.toUpperCase()
  ) || { code, name: code, city: '', country: '' };
};