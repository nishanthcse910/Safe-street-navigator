
import React, { useRef, useEffect, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, CheckCircle } from 'lucide-react';
import 'mapbox-gl/dist/mapbox-gl.css';

interface MapSelectorProps {
  onLocationSelect?: (location: {
    lat: number;
    lng: number;
    address: string;
  }) => void;
  apiKey?: string;
}

const MapSelector: React.FC<MapSelectorProps> = ({ onLocationSelect, apiKey }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const marker = useRef<mapboxgl.Marker | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    if (!mapContainer.current || !apiKey) return;

    // Set Mapbox access token
    mapboxgl.accessToken = apiKey;

    // Get user's current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const coords: [number, number] = [
            position.coords.longitude,
            position.coords.latitude
          ];
          setUserLocation(coords);
          initializeMap(coords);
        },
        () => {
          // Fallback to default location (San Francisco)
          const defaultCoords: [number, number] = [-122.4194, 37.7749];
          setUserLocation(defaultCoords);
          initializeMap(defaultCoords);
        }
      );
    }
  }, [apiKey]);

  const initializeMap = (center: [number, number]) => {
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: center,
      zoom: 14
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Add click handler for map
    map.current.on('click', async (e) => {
      const { lng, lat } = e.lngLat;
      
      // Remove existing marker
      if (marker.current) {
        marker.current.remove();
      }

      // Add new marker
      marker.current = new mapboxgl.Marker({
        color: '#3b82f6'
      })
        .setLngLat([lng, lat])
        .addTo(map.current!);

      // Reverse geocoding
      try {
        const response = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`
        );
        const data = await response.json();
        const address = data.features[0]?.place_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
        
        const location = { lat, lng, address };
        setSelectedLocation(location);
      } catch (error) {
        console.error('Reverse geocoding failed:', error);
        const location = { lat, lng, address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
        setSelectedLocation(location);
      }
    });
  };

  const confirmLocation = () => {
    if (selectedLocation && onLocationSelect) {
      onLocationSelect(selectedLocation);
    }
  };

  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          // Center map on current location
          if (map.current) {
            map.current.flyTo({ center: [lng, lat], zoom: 16 });
          }

          // Remove existing marker
          if (marker.current) {
            marker.current.remove();
          }

          // Add marker at current location
          marker.current = new mapboxgl.Marker({
            color: '#10b981'
          })
            .setLngLat([lng, lat])
            .addTo(map.current!);

          // Get address
          try {
            const response = await fetch(
              `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${mapboxgl.accessToken}`
            );
            const data = await response.json();
            const address = data.features[0]?.place_name || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            
            const location = { lat, lng, address };
            setSelectedLocation(location);
          } catch (error) {
            console.error('Reverse geocoding failed:', error);
            const location = { lat, lng, address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
            setSelectedLocation(location);
          }
        },
        (error) => {
          console.error('Error getting current location:', error);
        }
      );
    }
  };

  if (!apiKey) {
    return (
      <Card className="w-full h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">Please add your Mapbox API key to use the map feature.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <div ref={mapContainer} className="w-full h-96 rounded-lg shadow-lg" />
        
        {/* Current location button */}
        <Button
          onClick={useCurrentLocation}
          className="absolute top-4 left-4 bg-white/90 text-gray-700 hover:bg-white shadow-lg"
          size="sm"
        >
          <MapPin className="w-4 h-4 mr-2" />
          Use Current Location
        </Button>
      </div>

      {/* Selected location info */}
      {selectedLocation && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-start space-x-3">
              <MapPin className="w-5 h-5 text-blue-600 mt-1" />
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 dark:text-white">Selected Location</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {selectedLocation.address}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Coordinates: {selectedLocation.lat.toFixed(6)}, {selectedLocation.lng.toFixed(6)}
                </p>
              </div>
              <Button
                onClick={confirmLocation}
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Confirm
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="text-center">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Tap anywhere on the map to select a location for your report
        </p>
      </div>
    </div>
  );
};

export default MapSelector;
