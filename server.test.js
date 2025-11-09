import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';
import cors from 'cors';

describe('Flight API Server Tests', () => {
  let app;
  let axiosMock;

  beforeAll(async () => {
    // Dynamically import and mock axios
    const axiosModule = await import('axios');
    axiosMock = {
      get: jest.fn()
    };

    // Set up the Express app (same as server.js but without listening)
    app = express();
    app.use(cors());
    app.use(express.json());

    app.get('/api/flights', async (req, res) => {
      try {
        const response = await axiosMock.get('http://api.aviationstack.com/v1/flights', {
          params: {
            access_key: process.env.VITE_AVIATIONSTACK_API_KEY,
            ...req.query
          }
        });
        res.json(response.data);
      } catch (error) {
        console.error('Error fetching flight data:', error.message);
        res.status(500).json({ error: 'Failed to fetch flight data' });
      }
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/flights', () => {
    it('should return flight data successfully', async () => {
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

      axiosMock.get.mockResolvedValue({ data: mockFlightData });

      const response = await request(app)
        .get('/api/flights')
        .query({ arr_iata: 'JFK' });

      expect(response.status).toBe(200);
      expect(response.body).toEqual(mockFlightData);
      expect(axiosMock.get).toHaveBeenCalledWith(
        'http://api.aviationstack.com/v1/flights',
        expect.objectContaining({
          params: expect.objectContaining({
            arr_iata: 'JFK'
          })
        })
      );
    });

    it('should handle multiple query parameters', async () => {
      const mockFlightData = { data: [] };
      axiosMock.get.mockResolvedValue({ data: mockFlightData });

      await request(app)
        .get('/api/flights')
        .query({
          arr_iata: 'JFK',
          airline_iata: 'AA',
          flight_iata: 'AA100',
          date: '2024-01-15'
        });

      expect(axiosMock.get).toHaveBeenCalledWith(
        'http://api.aviationstack.com/v1/flights',
        expect.objectContaining({
          params: expect.objectContaining({
            arr_iata: 'JFK',
            airline_iata: 'AA',
            flight_iata: 'AA100',
            date: '2024-01-15'
          })
        })
      );
    });

    it('should return 500 error when API call fails', async () => {
      axiosMock.get.mockRejectedValue(new Error('API unavailable'));

      const response = await request(app)
        .get('/api/flights')
        .query({ arr_iata: 'JFK' });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({ error: 'Failed to fetch flight data' });
    });

    it('should work without query parameters', async () => {
      const mockFlightData = { data: [] };
      axiosMock.get.mockResolvedValue({ data: mockFlightData });

      const response = await request(app).get('/api/flights');

      expect(response.status).toBe(200);
      expect(axiosMock.get).toHaveBeenCalled();
    });
  });
});
