#!/usr/bin/env node

/**
 * Manual API Testing Script
 *
 * This script allows you to test the Express server API manually.
 * It makes real API calls to test the integration.
 *
 * Usage:
 *   node test-api-manual.js
 *
 * Make sure to:
 * 1. Set VITE_AVIATIONSTACK_API_KEY in your .env file
 * 2. Start the server with: node server.js
 * 3. Run this script in another terminal
 */

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = 'http://localhost:3001';
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSection(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60));
}

async function testAPI() {
  logSection('Flight API Manual Testing');

  if (!process.env.VITE_AVIATIONSTACK_API_KEY) {
    log('⚠️  Warning: VITE_AVIATIONSTACK_API_KEY not set in environment', 'yellow');
    log('Please add it to your .env file', 'yellow');
  }

  // Test 1: Basic endpoint test (no parameters)
  logSection('Test 1: GET /api/flights (no parameters)');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/flights`);
    log('✓ Status: ' + response.status, 'green');
    log('✓ Response received: ' + JSON.stringify(response.data).substring(0, 200) + '...', 'green');
    if (response.data.data) {
      log(`✓ Found ${response.data.data.length} flights`, 'green');
    }
  } catch (error) {
    log('✗ Error: ' + error.message, 'red');
    if (error.code === 'ECONNREFUSED') {
      log('  Make sure the server is running on port 3001', 'yellow');
      log('  Run: node server.js', 'yellow');
      return;
    }
  }

  // Test 2: Search by arrival airport
  logSection('Test 2: GET /api/flights?arr_iata=JFK');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/flights`, {
      params: { arr_iata: 'JFK' }
    });
    log('✓ Status: ' + response.status, 'green');
    if (response.data.data) {
      log(`✓ Found ${response.data.data.length} flights to JFK`, 'green');
      if (response.data.data.length > 0) {
        const flight = response.data.data[0];
        log(`  Sample flight: ${flight.flight?.iata || 'N/A'} - ${flight.airline?.name || 'N/A'}`, 'blue');
      }
    }
  } catch (error) {
    log('✗ Error: ' + error.message, 'red');
    if (error.response) {
      log(`  Status: ${error.response.status}`, 'yellow');
      log(`  Data: ${JSON.stringify(error.response.data)}`, 'yellow');
    }
  }

  // Test 3: Search by airline
  logSection('Test 3: GET /api/flights?airline_iata=AA');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/flights`, {
      params: { airline_iata: 'AA' }
    });
    log('✓ Status: ' + response.status, 'green');
    if (response.data.data) {
      log(`✓ Found ${response.data.data.length} American Airlines flights`, 'green');
    }
  } catch (error) {
    log('✗ Error: ' + error.message, 'red');
  }

  // Test 4: Search with multiple parameters
  logSection('Test 4: GET /api/flights with multiple params');
  try {
    const response = await axios.get(`${API_BASE_URL}/api/flights`, {
      params: {
        arr_iata: 'LAX',
        airline_iata: 'UA'
      }
    });
    log('✓ Status: ' + response.status, 'green');
    if (response.data.data) {
      log(`✓ Found ${response.data.data.length} United Airlines flights to LAX`, 'green');
    }
  } catch (error) {
    log('✗ Error: ' + error.message, 'red');
  }

  // Test 5: Search with date
  logSection('Test 5: GET /api/flights with date parameter');
  const today = new Date().toISOString().split('T')[0];
  try {
    const response = await axios.get(`${API_BASE_URL}/api/flights`, {
      params: { date: today }
    });
    log('✓ Status: ' + response.status, 'green');
    if (response.data.data) {
      log(`✓ Found ${response.data.data.length} flights for ${today}`, 'green');
    }
  } catch (error) {
    log('✗ Error: ' + error.message, 'red');
  }

  // Test 6: Error handling - invalid endpoint
  logSection('Test 6: Error handling - invalid endpoint');
  try {
    await axios.get(`${API_BASE_URL}/api/invalid`);
    log('✗ Should have failed but succeeded', 'red');
  } catch (error) {
    if (error.response && error.response.status === 404) {
      log('✓ Correctly returns 404 for invalid endpoint', 'green');
    } else {
      log('✗ Unexpected error: ' + error.message, 'red');
    }
  }

  logSection('Testing Complete!');
  log('\nTo run automated unit tests, use: npm test', 'cyan');
}

// Run the tests
testAPI().catch(error => {
  log('Fatal error: ' + error.message, 'red');
  process.exit(1);
});
