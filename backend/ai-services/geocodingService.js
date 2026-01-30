import logger from '../utils/logger.js';

class GeocodingService {
  constructor() {
    this.nominatimUrl = 'https://nominatim.openstreetmap.org';
  }

  async geocode(placeName) {
    try {
      const response = await fetch(
        `${this.nominatimUrl}/search?q=${encodeURIComponent(placeName)}&format=json&limit=1`,
        {
          headers: {
            'User-Agent': 'Campus-AI-Assistant/1.0'
          }
        }
      );

      if (!response.ok) return null;

      const data = await response.json();
      if (data.length === 0) return null;

      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        displayName: data[0].display_name
      };
    } catch (error) {
      logger.error('Geocoding error', { error: error.message, placeName });
      return null;
    }
  }

  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return distance;
  }

  toRad(degrees) {
    return degrees * (Math.PI / 180);
  }

  async getDistanceBetweenPlaces(place1, place2) {
    const [coord1, coord2] = await Promise.all([
      this.geocode(place1),
      this.geocode(place2)
    ]);

    if (!coord1 || !coord2) {
      return null;
    }

    // Calculate straight-line distance
    const straightDistance = this.calculateDistance(
      coord1.lat,
      coord1.lng,
      coord2.lat,
      coord2.lng
    );

    // Get road distance from OSRM
    const roadDistance = await this.getRoadDistance(coord1, coord2);

    return {
      distance: roadDistance || straightDistance.toFixed(2),
      straightLineDistance: straightDistance.toFixed(2),
      from: coord1.displayName,
      to: coord2.displayName,
      coordinates: { from: coord1, to: coord2 },
      isRoadDistance: !!roadDistance
    };
  }

  async getRoadDistance(coord1, coord2) {
    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coord1.lng},${coord1.lat};${coord2.lng},${coord2.lat}?overview=false`,
        {
          headers: {
            'User-Agent': 'Campus-AI-Assistant/1.0'
          }
        }
      );

      if (!response.ok) return null;

      const data = await response.json();
      if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
        return null;
      }

      const distanceInKm = (data.routes[0].distance / 1000).toFixed(2);
      const durationInMin = Math.round(data.routes[0].duration / 60);

      return `${distanceInKm} km (${durationInMin} min by car)`;
    } catch (error) {
      logger.error('Road distance error', { error: error.message });
      return null;
    }
  }
}

export default new GeocodingService();
