// serpApiService.js: Service that handles external API communication with SerpAPI to fetch flight data.

const axios = require('axios');

const SERPAPI_BASE_URL = 'https://serpapi.com/search';

exports.searchFlights = async (params) => {
  // Asynchronous function to query the Google Flights engine via SerpAPI using provided search parameters.
  const {
    departure_id,
    arrival_id,
    outbound_date,
    return_date,
    type,
    travel_class,
    adults,
    children,
    infants_in_seat,
    infants_on_lap
  } = params;

  // Constructs the query object with API credentials, flight details, and localization settings.
  const queryParams = {
    engine: 'google_flights',
    api_key: process.env.SERPAPI_KEY,
    departure_id,
    arrival_id,
    outbound_date,
    travel_class,
    adults,
    children,
    infants_in_seat,
    infants_on_lap,
    currency: 'USD',
    hl: 'en'
  };

  // Configures trip type logic: ensures return dates are only included for round trips (type '1') to satisfy API requirements.
  if (type === '1' && return_date) {
    queryParams.type = '1';
    queryParams.return_date = return_date;
  } else if (type === '2') {
    queryParams.type = '2';
    // Do NOT include return_date for one-way
  }

  try {
    // Executes the HTTP GET request to SerpAPI and returns the raw JSON response.
    const response = await axios.get(SERPAPI_BASE_URL, { params: queryParams });
    return response.data;
  } catch (error) {
    // Handles network or API errors by logging details and throwing a generic error message.
    console.error('SerpAPI Error:', error.response?.data || error.message);
    throw new Error('Failed to fetch flight data from SerpAPI');
  }
};