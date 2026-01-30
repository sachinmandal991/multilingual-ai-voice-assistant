import React, { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store/appStore';
import { Navigation, MapPin, Locate } from 'lucide-react';

const CampusMapLeaflet = () => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const userMarkerRef = useRef(null);
  const locationMarkersRef = useRef({});
  const routeLayerRef = useRef(null);
  const { highlightedLocation, setUserLocation } = useAppStore();
  const [userLocation, setLocalUserLocation] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const [navigationSteps, setNavigationSteps] = useState([]);
  const [isNavigating, setIsNavigating] = useState(false);

  const showRoute = async (from, to) => {
    if (!mapInstanceRef.current || !window.L) return;

    const L = window.L;

    // Remove old route
    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current);
    }

    try {
      // Get route from OSRM
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=true`
      );

      const data = await response.json();

      if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const coordinates = route.geometry.coordinates.map(coord => [coord[1], coord[0]]);

        // Draw route on map
        routeLayerRef.current = L.polyline(coordinates, {
          color: '#3b82f6',
          weight: 6,
          opacity: 0.8,
          lineJoin: 'round',
          lineCap: 'round'
        }).addTo(mapInstanceRef.current);

        // Fit map to show entire route
        mapInstanceRef.current.fitBounds(routeLayerRef.current.getBounds(), {
          padding: [50, 50]
        });

        // Extract turn-by-turn instructions
        const steps = route.legs[0].steps.map((step, index) => ({
          instruction: step.maneuver.instruction || `Step ${index + 1}`,
          distance: (step.distance / 1000).toFixed(2) + ' km',
          duration: Math.round(step.duration / 60) + ' min'
        }));

        setNavigationSteps(steps);
        setIsNavigating(true);
      }
    } catch (error) {
      console.error('Error fetching route:', error);
    }
  };

  // Campus locations with real coordinates - KPR Institute of Engineering and Technology
  const campusLocations = {
    'kpr college': { lat: 11.0219, lng: 77.0091, label: 'KPR Institute', color: '#ef4444' },
    library: { lat: 11.0220, lng: 77.0092, label: 'Central Library', color: '#3b82f6' },
    canteen: { lat: 11.0218, lng: 77.0090, label: 'Student Canteen', color: '#10b981' },
    auditorium: { lat: 11.0221, lng: 77.0093, label: 'Main Auditorium', color: '#f59e0b' },
    office: { lat: 11.0217, lng: 77.0089, label: 'Admin Office', color: '#8b5cf6' },
  };

  useEffect(() => {
    // Load Leaflet CSS and JS
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.crossOrigin = 'anonymous';
      document.head.appendChild(link);
    }

    if (!window.L) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.crossOrigin = 'anonymous';
      script.onload = initMap;
      script.onerror = () => console.error('Failed to load Leaflet');
      document.body.appendChild(script);
    } else {
      initMap();
    }

    return () => {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          console.error('Error removing map:', e);
        }
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const initMap = () => {
    if (!window.L || !mapRef.current || mapInstanceRef.current) return;

    const L = window.L;
    const map = L.map(mapRef.current, {
      zoomControl: false,
      attributionControl: false
    }).setView([11.0219, 77.0091], 17);

    // Satellite imagery from Esri
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
    }).addTo(map);

    // Add labels overlay
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map);

    // Add custom zoom control
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Add campus location markers
    Object.entries(campusLocations).forEach(([key, loc]) => {
      const markerIcon = window.L.divIcon({
        className: 'custom-marker',
        html: `<div style="background-color: ${loc.color}; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" stroke-width="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
        </div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      const marker = window.L.marker([loc.lat, loc.lng], { icon: markerIcon })
        .addTo(map)
        .bindPopup(`<b>${loc.label}</b><br>Click for directions`);

      locationMarkersRef.current[key] = marker;
    });

    mapInstanceRef.current = map;
  };

  // Highlight location on map and show route
  useEffect(() => {
    if (!mapInstanceRef.current || !highlightedLocation) return;

    const location = campusLocations[highlightedLocation];
    if (location && userLocation) {
      showRoute(userLocation, location).catch(err => console.error('Route error:', err));
    } else if (location) {
      mapInstanceRef.current.setView([location.lat, location.lng], 18, { animate: true });
      locationMarkersRef.current[highlightedLocation]?.openPopup();
    }
  }, [highlightedLocation, userLocation]);

  // Track user location
  const startTracking = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsTracking(true);

    navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const location = { lat: latitude, lng: longitude };
        setLocalUserLocation(location);
        setUserLocation(location); // Save to global store for AI

        if (mapInstanceRef.current && window.L) {
          const L = window.L;

          // Remove old user marker
          if (userMarkerRef.current) {
            mapInstanceRef.current.removeLayer(userMarkerRef.current);
          }

          // Add new user marker
          const userIcon = L.divIcon({
            className: 'user-marker',
            html: `<div style="background-color: #ef4444; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.5); animation: pulse 2s infinite;"></div>`,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          });

          userMarkerRef.current = L.marker([latitude, longitude], { icon: userIcon })
            .addTo(mapInstanceRef.current)
            .bindPopup('You are here');

          mapInstanceRef.current.setView([latitude, longitude], 18);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setIsTracking(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
          <Navigation className="w-5 h-5 text-primary-500" />
          Campus Map
        </h2>
        <button
          onClick={startTracking}
          disabled={isTracking}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isTracking
              ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-primary-500 text-white hover:bg-primary-600'
          }`}
        >
          <Locate className="w-4 h-4" />
          {isTracking ? 'Tracking...' : 'My Location'}
        </button>
      </div>

      <div
        ref={mapRef}
        className="w-full h-[400px] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700"
      />

      {userLocation && (
        <div className="mt-3 text-xs text-gray-600 dark:text-gray-400">
          Your location: {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
        </div>
      )}

      {isNavigating && navigationSteps.length > 0 && (
        <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 max-h-48 overflow-y-auto">
          <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2">
            <Navigation className="w-4 h-4" />
            Turn-by-Turn Directions
          </h3>
          <div className="space-y-2">
            {navigationSteps.map((step, index) => (
              <div key={index} className="flex items-start gap-3 text-xs">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                  {index + 1}
                </div>
                <div className="flex-1">
                  <p className="text-gray-800 dark:text-gray-200 font-medium">{step.instruction}</p>
                  <p className="text-gray-500 dark:text-gray-400 mt-1">
                    {step.distance} • {step.duration}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              setIsNavigating(false);
              setNavigationSteps([]);
              if (routeLayerRef.current && mapInstanceRef.current) {
                mapInstanceRef.current.removeLayer(routeLayerRef.current);
              }
            }}
            className="mt-3 w-full px-3 py-2 bg-red-500 text-white rounded-lg text-xs font-medium hover:bg-red-600 transition-colors"
          >
            End Navigation
          </button>
        </div>
      )}

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.5); opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default CampusMapLeaflet;
