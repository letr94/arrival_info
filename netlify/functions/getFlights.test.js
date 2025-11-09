import { jest } from '@jest/globals';

describe('Netlify getFlights Function Tests', () => {
  let handler;
  let axiosMock;

  beforeAll(async () => {
    // Create axios mock
    axiosMock = {
      get: jest.fn(),
      default: {
        get: jest.fn()
      }
    };

    // Mock axios module
    const originalModule = await import('axios');
    axiosMock.get = jest.fn();
    axiosMock.default = { get: axiosMock.get };

    // Import handler with mocked axios
    const module = await import('./getFlights.js');
    handler = module.handler;

    // Replace axios.get in the handler's scope
    const axios = (await import('axios')).default;
    Object.defineProperty(axios, 'get', {
      value: axiosMock.get,
      writable: true
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.VITE_AVIATIONSTACK_API_KEY = 'test-api-key';

    // Reset mock implementation
    axiosMock.get.mockReset();
  });

  it('should return flight data successfully with all parameters', async () => {
    const mockFlightData = {
      pagination: { limit: 100, offset: 0, count: 1, total: 1 },
      data: [
        {
          flight_date: '2024-01-15',
          flight_status: 'scheduled',
          departure: {
            airport: 'Los Angeles International',
            iata: 'LAX',
            scheduled: '2024-01-15T10:00:00+00:00'
          },
          arrival: {
            airport: 'John F Kennedy International',
            iata: 'JFK',
            scheduled: '2024-01-15T18:00:00+00:00'
          },
          airline: { name: 'American Airlines', iata: 'AA' },
          flight: { number: '100', iata: 'AA100' }
        }
      ]
    };

    const axios = (await import('axios')).default;
    axios.get = jest.fn().mockResolvedValue({ data: mockFlightData });

    const event = {
      queryStringParameters: {
        arr_iata: 'JFK',
        airline_iata: 'AA',
        flight_iata: 'AA100',
        date: '2024-01-15'
      }
    };

    const result = await handler(event, {});

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body)).toEqual(mockFlightData);
  });

  it('should return 500 error when API call fails', async () => {
    const axios = (await import('axios')).default;
    axios.get = jest.fn().mockRejectedValue(new Error('API unavailable'));

    const event = {
      queryStringParameters: {
        arr_iata: 'JFK',
        airline_iata: undefined,
        flight_iata: undefined,
        date: undefined
      }
    };

    const result = await handler(event, {});

    expect(result.statusCode).toBe(500);
    expect(JSON.parse(result.body)).toEqual({ error: 'Failed to fetch flight data' });
  });

  it('should handle network errors gracefully', async () => {
    const axios = (await import('axios')).default;
    axios.get = jest.fn().mockRejectedValue(new Error('Network error'));

    const event = {
      queryStringParameters: {
        arr_iata: 'LAX',
        airline_iata: undefined,
        flight_iata: undefined,
        date: undefined
      }
    };

    const result = await handler(event, {});

    expect(result.statusCode).toBe(500);
    const body = JSON.parse(result.body);
    expect(body).toHaveProperty('error');
    expect(body.error).toBe('Failed to fetch flight data');
  });
});
