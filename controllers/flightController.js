// flightController.js: Controller handling flight search requests, parameter validation, and result rendering.

const serpApiService = require('../services/serpApiService');
const airportService = require('../services/airportService');
const flightDataService = require('../services/flightDataService');

exports.showSearchPage = (req, res) => {
  // Renders the main search page with the initial list of available airports.
  res.render('search', { 
    airports: airportService.getAllAirports() 
  });
};

exports.showResults = async (req, res) => {
  try {
    // Extract search parameters, passenger details, and filter options from the request query.
    const {
      departure_id,
      arrival_id,
      outbound_date,
      return_date,
      type = '1', // default to round trip
      travel_class = '1',
      adults = '1',
      children = '0',
      infants_in_seat = '0',
      infants_on_lap = '0',
      sort_by = 'best',
      max_emissions,
      min_legroom,
      amenities,
      exclude_overnight,
      max_layover_duration,
      airlines
    } = req.query;

    // Ensure essential parameters are present; render an error page if missing.
    if (!departure_id || !arrival_id || !outbound_date) {
      return res.render('error', { 
        error: 'Missing required search parameters' 
      });
    }

    // Determine if the trip is a round trip (type '1') to validate the return date.
    const isRoundTrip = type === '1';

    // Validate that a return date is provided for round trip selections.
    if (isRoundTrip && !return_date) {
      return res.render('error', { 
        error: 'Return date is required for round trip flights' 
      });
    }

    // Fetch flight data from SerpAPI using the formatted search parameters.
    const rawData = await serpApiService.searchFlights({
      departure_id,
      arrival_id,
      outbound_date,
      return_date: isRoundTrip ? return_date : undefined,
      type: isRoundTrip ? '1' : '2',
      travel_class,
      adults,
      children,
      infants_in_seat,
      infants_on_lap
    });

    // Normalize the raw API response structure and apply user-selected filters.
    let flights = flightDataService.normalizeFlights(rawData);

    flights = flightDataService.applyFilters(flights, {
      max_emissions: max_emissions ? parseInt(max_emissions) : null,
      min_legroom: min_legroom ? parseInt(min_legroom) : null,
      amenities: amenities ? amenities.split(',') : [],
      exclude_overnight: exclude_overnight === 'true',
      max_layover_duration: max_layover_duration ? parseInt(max_layover_duration) : null,
      airlines: airlines ? airlines.split(',') : []
    });

    // Sort the filtered flight list based on user preference (e.g., best, price, duration).
    flights = flightDataService.sortFlights(flights, sort_by);

    // Extract metadata and price insights from the raw API response.
    const searchParams = rawData.search_parameters || {};
    const priceInsights = rawData.price_insights || null;

    // Retrieve full airport details for display purposes.
    const departureAirport = airportService.getAirportByCode(departure_id);
    const arrivalAirport = airportService.getAirportByCode(arrival_id);

    // Render the results view with flight data, search context, and active filters.
    res.render('results', {
      flights,
      searchParams: {
        ...req.query,
        departure_id,
        arrival_id,
        outbound_date,
        return_date: isRoundTrip ? return_date : '',
        type,
        travel_class,
        adults,
        children,
        infants_in_seat,
        infants_on_lap
      },
      departureAirport,
      arrivalAirport,
      priceInsights,
      filters: {
        sort_by,
        max_emissions,
        min_legroom,
        amenities: amenities ? amenities.split(',') : [],
        exclude_overnight: exclude_overnight === 'true',
        max_layover_duration,
        airlines: airlines ? airlines.split(',') : []
      },
      allAirlines: flightDataService.getAllAirlines(flights)
    });

  } catch (error) {
    // Log the error and render a user-friendly error page if data fetching fails.
    console.error('Error fetching flights:', error);
    res.render('error', { 
      error: error.message || 'Failed to fetch flight data' 
    });
  }
};

exports.getAirports = (req, res) => {
  // API endpoint returning JSON data for airport autocomplete functionality based on a search string.
  const { q } = req.query;
  const results = airportService.searchAirports(q || '');
  res.json(results);
};