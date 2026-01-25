// flightDataService.js: Service responsible for normalizing raw API data, applying filters, and sorting flight results.

const airportService = require('./airportService');

exports.normalizeFlights = (rawData) => {
  // standardizes the raw flight data structure and calculates derived fields like duration, savings, and amenities.
  const bestFlights = rawData.best_flights || [];
  const otherFlights = rawData.other_flights || [];
  
  const allFlights = [
    ...bestFlights.map(f => ({ ...f, is_best: true })),
    ...otherFlights.map(f => ({ ...f, is_best: false }))
  ];

  return allFlights.map(flight => {
    // Calculate emissions tag
    const emissionsTag = getEmissionsTag(flight.carbon_emissions);
    
    // Calculate min legroom
    const legroomMinInches = getMinLegroom(flight.flights);
    
    // Extract amenities
    const amenities = extractAmenities(flight.flights);
    
    // Calculate price level and savings
    const priceLevel = flight.type || 'typical';
    const savings = flight.price_insights?.typical_price_range 
      ? flight.price_insights.typical_price_range[0] - flight.price 
      : 0;

    // Get airline names
    const airlines = getAirlines(flight.flights);

    // Calculate total duration
    const totalDuration = flight.total_duration || 0;

    // Check for overnight layovers
    const hasOvernightLayover = checkOvernightLayover(flight.flights);

    // Get max layover duration
    const maxLayoverDuration = getMaxLayoverDuration(flight.flights);

    // Count stops (number of flights - 1)
    const stops = flight.flights ? flight.flights.length - 1 : 0;

    return {
      ...flight,
      emissions_tag: emissionsTag,
      legroom_min_inches: legroomMinInches,
      amenities,
      price_level: priceLevel,
      savings,
      airlines,
      total_duration: totalDuration,
      has_overnight_layover: hasOvernightLayover,
      max_layover_duration: maxLayoverDuration,
      stops
    };
  });
};

exports.applyFilters = (flights, filters) => {
  // filters the flight list based on criteria like max emissions, legroom, amenities, and layover preferences.
  let filtered = [...flights];

  // Max emissions filter
  if (filters.max_emissions) {
    filtered = filtered.filter(f => {
      const emissions = f.carbon_emissions?.this_flight || 0;
      return emissions <= filters.max_emissions;
    });
  }

  // Min legroom filter
  if (filters.min_legroom) {
    filtered = filtered.filter(f => {
      return f.legroom_min_inches >= filters.min_legroom;
    });
  }

  // Amenities filter
  if (filters.amenities && filters.amenities.length > 0) {
    filtered = filtered.filter(f => {
      return filters.amenities.every(amenity => 
        f.amenities.includes(amenity)
      );
    });
  }

  // Exclude overnight layovers
  if (filters.exclude_overnight) {
    filtered = filtered.filter(f => !f.has_overnight_layover);
  }

  // Max layover duration
  if (filters.max_layover_duration) {
    filtered = filtered.filter(f => {
      return f.max_layover_duration <= filters.max_layover_duration;
    });
  }

  // Airlines filter
  if (filters.airlines && filters.airlines.length > 0) {
    filtered = filtered.filter(f => {
      return filters.airlines.some(airline => 
        f.airlines.includes(airline)
      );
    });
  }

  return filtered;
};

exports.sortFlights = (flights, sortBy) => {
  // sorts the array of flights based on the selected criteria (e.g., price, duration, emissions).
  const sorted = [...flights];

  switch (sortBy) {
    case 'cheapest':
      return sorted.sort((a, b) => a.price - b.price);
    
    case 'shortest':
      return sorted.sort((a, b) => a.total_duration - b.total_duration);
    
    case 'earliest':
      return sorted.sort((a, b) => {
        const aTime = new Date(a.flights[0]?.departure_airport?.time || 0);
        const bTime = new Date(b.flights[0]?.departure_airport?.time || 0);
        return aTime - bTime;
      });
    
    case 'greener':
      return sorted.sort((a, b) => {
        const aEmissions = a.carbon_emissions?.this_flight || Infinity;
        const bEmissions = b.carbon_emissions?.this_flight || Infinity;
        return aEmissions - bEmissions;
      });
    
    case 'fewest_stops':
      return sorted.sort((a, b) => a.stops - b.stops);
    
    case 'shortest_layover':
      return sorted.sort((a, b) => {
        // Direct flights (0 stops) come first
        if (a.stops === 0 && b.stops > 0) return -1;
        if (b.stops === 0 && a.stops > 0) return 1;
        // Then sort by max layover duration
        return a.max_layover_duration - b.max_layover_duration;
      });
    
    case 'best':
    default:
      // Keep original order (best flights first)
      return sorted;
  }
};

exports.getAllAirlines = (flights) => {
  // extracts a list of unique airline names from the flight data for filter options.
  const airlinesSet = new Set();
  
  flights.forEach(flight => {
    flight.airlines.forEach(airline => airlinesSet.add(airline));
  });

  return Array.from(airlinesSet).sort();
};

// Helper functions for internal calculations (emissions, legroom, layovers, etc.)

function getEmissionsTag(carbonEmissions) {
  if (!carbonEmissions) return null;
  
  const difference = carbonEmissions.difference_percent;
  
  if (difference <= -20) return 'excellent';
  if (difference <= -10) return 'good';
  if (difference >= 10) return 'high';
  return 'typical';
}

function getMinLegroom(flights) {
  if (!flights || flights.length === 0) return 0;
  
  const legrooms = flights
    .map(f => f.legroom)
    .filter(l => l)
    .map(l => {
      const match = l.match(/(\d+)/);
      return match ? parseInt(match[1]) : 0;
    });

  return legrooms.length > 0 ? Math.min(...legrooms) : 0;
}

function extractAmenities(flights) {
  if (!flights || flights.length === 0) return [];
  
  const amenitiesSet = new Set();
  
  flights.forEach(flight => {
    if (flight.amenities) {
      flight.amenities.forEach(amenity => amenitiesSet.add(amenity));
    }
  });

  return Array.from(amenitiesSet);
}

function getAirlines(flights) {
  if (!flights || flights.length === 0) return [];
  
  const airlinesSet = new Set();
  
  flights.forEach(flight => {
    if (flight.airline) {
      airlinesSet.add(flight.airline);
    }
  });

  return Array.from(airlinesSet);
}

function checkOvernightLayover(flights) {
  if (!flights || flights.length <= 1) return false;
  
  for (let i = 0; i < flights.length - 1; i++) {
    const arrivalTime = new Date(flights[i].arrival_airport?.time);
    const nextDepartureTime = new Date(flights[i + 1].departure_airport?.time);
    
    // Check if dates are different (overnight)
    if (arrivalTime.toDateString() !== nextDepartureTime.toDateString()) {
      return true;
    }
  }
  
  return false;
}

function getMaxLayoverDuration(flights) {
  if (!flights || flights.length <= 1) return 0;
  
  let maxDuration = 0;
  
  for (let i = 0; i < flights.length - 1; i++) {
    const arrivalTime = new Date(flights[i].arrival_airport?.time);
    const nextDepartureTime = new Date(flights[i + 1].departure_airport?.time);
    
    const layoverMinutes = (nextDepartureTime - arrivalTime) / (1000 * 60);
    maxDuration = Math.max(maxDuration, layoverMinutes);
  }
  
  return maxDuration;
}