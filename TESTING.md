# API Testing Guide

This document describes how to test the Flight API in this project.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file with your API key:
```bash
VITE_AVIATIONSTACK_API_KEY=your_api_key_here
```

## Running Tests

### Automated Unit Tests

Run all tests:
```bash
npm test
```

Run tests in watch mode (auto-rerun on file changes):
```bash
npm test:watch
```

Run tests with coverage report:
```bash
npm test:coverage
```

The automated tests use Jest and mock the external API calls, so they don't require a real API key and run quickly.

### Manual Integration Tests

The manual test script makes real API calls to test the integration:

1. Start the Express server:
```bash
npm run server
```

2. In another terminal, run the manual test:
```bash
npm run test:manual
```

**Note:** Manual tests require:
- A valid `VITE_AVIATIONSTACK_API_KEY` in your `.env` file
- The Express server running on port 3001

## Test Coverage

The test suite covers:

### Express Server (`server.js`)
- ✓ Successful flight data retrieval
- ✓ Multiple query parameters handling
- ✓ Error handling for API failures
- ✓ Requests without query parameters

### Netlify Function (`netlify/functions/getFlights.js`)
- ✓ Successful flight data retrieval with all parameters
- ✓ Partial parameters handling
- ✓ Error handling for API failures
- ✓ Network error handling
- ✓ API key configuration

## API Endpoints

### Express Server
- **URL:** `http://localhost:3001/api/flights`
- **Method:** GET
- **Query Parameters:**
  - `arr_iata` - Arrival airport IATA code (e.g., "JFK")
  - `airline_iata` - Airline IATA code (e.g., "AA")
  - `flight_iata` - Flight IATA code (e.g., "AA100")
  - `date` - Flight date in YYYY-MM-DD format

### Netlify Function
- **URL:** `/.netlify/functions/getFlights`
- **Method:** GET
- **Query Parameters:** Same as Express server

## Example Requests

### Using curl

Search for flights arriving at JFK:
```bash
curl "http://localhost:3001/api/flights?arr_iata=JFK"
```

Search for American Airlines flights:
```bash
curl "http://localhost:3001/api/flights?airline_iata=AA"
```

Search with multiple parameters:
```bash
curl "http://localhost:3001/api/flights?arr_iata=LAX&airline_iata=UA&date=2024-01-15"
```

### Using JavaScript/Axios

```javascript
import axios from 'axios';

const response = await axios.get('http://localhost:3001/api/flights', {
  params: {
    arr_iata: 'JFK',
    airline_iata: 'AA'
  }
});

console.log(response.data);
```

## Troubleshooting

### Tests fail with "Cannot find module"
Make sure you've installed all dependencies with `npm install`.

### Manual tests fail with "ECONNREFUSED"
Ensure the Express server is running on port 3001 with `npm run server`.

### API returns empty results
- Check that your API key is valid and has remaining credits
- Try different search parameters (some airports/airlines may not have current data)
- Check the AviationStack API documentation for supported airports

### Jest module errors
The project uses ES modules. Make sure the `jest.config.js` is properly configured and you're using the correct test command from `package.json`.
