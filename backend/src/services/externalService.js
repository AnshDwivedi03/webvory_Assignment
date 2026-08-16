const axios = require('axios');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

// In-memory cache for external API responses
let cache = {
  data: null,
  timestamp: null,
  ttl: 5 * 60 * 1000, // 5 minutes
};

class ExternalService {
  constructor() {
    this.client = axios.create({
      baseURL: 'https://jsonplaceholder.typicode.com',
      timeout: 10000, // 10 second timeout
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'TaskDashboard/1.0',
      },
    });
  }

  /**
   * Fetch users from JSONPlaceholder API.
   * Implements caching, timeout, and error handling.
   */
  async getExternalUsers() {
    // Check cache first
    if (cache.data && cache.timestamp && (Date.now() - cache.timestamp) < cache.ttl) {
      logger.debug('Returning cached external users');
      return { users: cache.data, cached: true };
    }

    try {
      logger.info('Fetching external users from JSONPlaceholder');

      const response = await this.client.get('/users');

      // Process and transform the API response
      const users = response.data.map((user) => ({
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        phone: user.phone,
        website: user.website,
        company: user.company?.name || 'N/A',
        city: user.address?.city || 'N/A',
      }));

      // Update cache
      cache.data = users;
      cache.timestamp = Date.now();

      return { users, cached: false };
    } catch (error) {
      logger.error('External API request failed', {
        message: error.message,
        code: error.code,
      });

      // Return cached data if available (stale cache fallback)
      if (cache.data) {
        logger.warn('Returning stale cached data due to API failure');
        return { users: cache.data, cached: true, stale: true };
      }

      if (error.code === 'ECONNABORTED') {
        throw ApiError.internal('External API request timed out');
      }
      if (error.response) {
        throw ApiError.internal(`External API returned status ${error.response.status}`);
      }
      throw ApiError.internal('Failed to connect to external API');
    }
  }
}

module.exports = new ExternalService();
