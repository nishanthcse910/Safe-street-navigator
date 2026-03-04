
import React, { useRef, useEffect, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, CheckCircle } from 'lucide-react';

interface GoogleMapSelectorProps {
  onLocationSelect?: (location: {
    lat: number;
    lng: number;
    address: string;
  }) => void;
  apiKey?: string;
}

const GoogleMapSelector: React.FC<GoogleMapSelectorProps> = ({ onLocationSelect, apiKey }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markerRef = useRef<google.maps.Marker | null>(null);
  const geocoderRef = useRef<google.maps.Geocoder | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!mapContainer.current || !apiKey) {
      setIsLoading(false);
      return;
    }

    const loader = new Loader({
      apiKey: apiKey,
      version: 'weekly',
      libraries: ['places', 'geometry']
    });

    loader.load().then(() => {
      initializeMap();
    }).catch((error) => {
      console.error('Error loading Google Maps:', error);
      setIsLoading(false);
    });
  }, [apiKey]);

  const initializeMap = () => {
    if (!mapContainer.current) return;

    // Get user's current location or use default
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          createMap(userLocation);
        },
        () => {
          // Fallback to San Francisco
          const defaultLocation = { lat: 37.7749, lng: -122.4194 };
          createMap(defaultLocation);
        }
      );
    } else {
      const defaultLocation = { lat: 37.7749, lng: -122.4194 };
      createMap(defaultLocation);
    }
  };

  const createMap = (center: { lat: number; lng: number }) => {
    if (!mapContainer.current || !window.google) return;

    mapRef.current = new window.google.maps.Map(mapContainer.current, {
      center: center,
      zoom: 14,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      styles: [
        {
          featureType: 'poi',
          elementType: 'labels',
          stylers: [{ visibility: 'off' }]
        }
      ]
    });

    geocoderRef.current = new window.google.maps.Geocoder();

    // Add click listener to map
    mapRef.current.addListener('click', (event: google.maps.MapMouseEvent) => {
      if (event.latLng) {
        const lat = event.latLng.lat();
        const lng = event.latLng.lng();
        handleLocationSelect(lat, lng);
      }
    });

    setIsLoading(false);
  };

  const handleLocationSelect = async (lat: number, lng: number) => {
    if (!mapRef.current || !geocoderRef.current || !window.google) return;

    // Remove existing marker
    if (markerRef.current) {
      markerRef.current.setMap(null);
    }

    // Add new marker
    markerRef.current = new window.google.maps.Marker({
      position: { lat, lng },
      map: mapRef.current,
      animation: window.google.maps.Animation.DROP
    });

    // Reverse geocoding
    try {
      const response = await geocoderRef.current.geocode({
        location: { lat, lng }
      });

      const address = response.results[0]?.formatted_address || `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
      
      const location = { lat, lng, address };
      setSelectedLocation(location);
    } catch (error) {
      console.error('Geocoding failed:', error);
      const location = { lat, lng, address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
      setSelectedLocation(location);
    }
  };

  const confirmLocation = () => {
    if (selectedLocation && onLocationSelect) {
      onLocationSelect(selectedLocation);
    }
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation || !mapRef.current) return;

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const userLocation = { lat, lng };

        // Center map on current location
        mapRef.current?.setCenter(userLocation);
        mapRef.current?.setZoom(16);

        handleLocationSelect(lat, lng);
      },
      (error) => {
        console.error('Error getting current location:', error);
      }
    );
  };

  if (!apiKey) {
    return (
      <Card className="w-full h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">Please add your Google Maps API key to use the map feature.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <div ref={mapContainer} className="w-full h-96 rounded-lg shadow-lg bg-gray-200" />
        
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-600">Loading map...</p>
            </div>
          </div>
        )}
        
        {!isLoading && (
          <Button
            onClick={useCurrentLocation}
            className="absolute top-4 left-4 bg-white/90 text-gray-700 hover:bg-white shadow-lg"
            size="sm"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Use Current Location
          </Button>
        )}
      </div>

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

export default GoogleMapSelector;
