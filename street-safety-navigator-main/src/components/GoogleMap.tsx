import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { reportsService, Report } from '@/services/reportsService';

interface GoogleMapProps {
  center?: { lat: number; lng: number };
  markers?: Report[];
  showHeatmap?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
}

declare global {
  interface Window {
    google: any;
    initMap: () => void;
  }
}

const GoogleMap: React.FC<GoogleMapProps> = ({ 
  center = { lat: 13.0827, lng: 80.2707 }, 
  markers = [],
  showHeatmap = false,
  onLocationSelect 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [heatmapLayer, setHeatmapLayer] = useState<any>(null);
  const [currentMarkers, setCurrentMarkers] = useState<any[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (map) {
      // Clear existing markers
      clearMarkers();
      
      if (showHeatmap) {
        createHeatmap();
      } else {
        createMarkers();
      }
    }
  }, [map, markers, showHeatmap]);

  const clearMarkers = () => {
    currentMarkers.forEach(marker => {
      if (marker.setMap) {
        marker.setMap(null);
      }
    });
    setCurrentMarkers([]);
    
    if (heatmapLayer && heatmapLayer.setMap) {
      heatmapLayer.setMap(null);
      setHeatmapLayer(null);
    }
  };

  const createMarkers = () => {
    if (!map || markers.length === 0) return;

    const newMarkers = markers.map(report => {
      const marker = new window.google.maps.Marker({
        position: { lat: report.lat, lng: report.lng },
        map: map,
        title: report.type,
        icon: {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
            `<svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="8" fill="${getRiskColor(report.riskLevel)}" stroke="white" stroke-width="2"/>
            </svg>`
          )}`,
          scaledSize: new window.google.maps.Size(20, 20)
        }
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="margin: 0 0 4px 0; font-weight: bold;">${report.type}</h3>
            <p style="margin: 0; font-size: 12px;">📍 ${report.location}</p>
            <p style="margin: 4px 0 0 0; font-size: 11px;">${report.date} ${report.time}</p>
            <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; background: ${getRiskBgColor(report.riskLevel)}; color: white;">
              ${report.riskLevel} Risk
            </span>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(map, marker);
      });

      return marker;
    });

    setCurrentMarkers(newMarkers);
  };

  const createHeatmap = () => {
    if (!map || markers.length === 0) return;

    // Check if visualization library is available
    if (window.google.maps.visualization && window.google.maps.visualization.HeatmapLayer) {
      const heatmapData = markers.map(report => {
        // Create weighted data points based on risk level
        const weight = report.riskLevel === 'High' ? 3 : report.riskLevel === 'Medium' ? 2 : 1;
        return {
          location: new window.google.maps.LatLng(report.lat, report.lng),
          weight: weight
        };
      });

      const heatmap = new window.google.maps.visualization.HeatmapLayer({
        data: heatmapData,
        map: map,
        radius: 50,
        opacity: 0.7,
        gradient: [
          'rgba(0, 255, 0, 0)',    // Transparent green
          'rgba(0, 255, 0, 1)',    // Green
          'rgba(255, 255, 0, 1)',  // Yellow
          'rgba(255, 165, 0, 1)',  // Orange
          'rgba(255, 0, 0, 1)'     // Red
        ]
      });

      setHeatmapLayer(heatmap);
    } else {
      // Fallback: Create custom circle overlays to simulate heatmap
      const newMarkers = markers.map(report => {
        const weight = report.riskLevel === 'High' ? 3 : report.riskLevel === 'Medium' ? 2 : 1;
        const color = report.riskLevel === 'High' ? '#ff0000' : 
                     report.riskLevel === 'Medium' ? '#ffa500' : '#00ff00';
        
        const circle = new window.google.maps.Circle({
          strokeColor: color,
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: color,
          fillOpacity: 0.3,
          map: map,
          center: { lat: report.lat, lng: report.lng },
          radius: 200 * weight // Larger radius for higher risk
        });
        
        return circle;
      });
      
      setCurrentMarkers(newMarkers);
    }
  };

  const loadGoogleMaps = () => {
    if (window.google && window.google.maps) {
      initializeMap();
      return;
    }

    // Use provided API key with visualization library for heatmap
    const apiKey = 'AIzaSyDTRlpirVssP8_Rtmy6u5_5FHa-XRiTbPo';
    
    // Create script element
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=visualization&callback=initMap`;
    script.async = true;
    script.defer = true;
    
    // Set global callback
    window.initMap = initializeMap;
    
    script.onerror = () => {
      setError('Map could not load. Check API key or connection.');
    };
    
    document.head.appendChild(script);
  };

  const initializeMap = () => {
    if (!mapRef.current) return;

    try {
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: center,
        zoom: 13,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      // Add custom control for "Center to Chennai"
      const centerButton = document.createElement('button');
      centerButton.textContent = 'Center to Chennai';
      centerButton.style.cssText = `
        background: white;
        border: none;
        border-radius: 2px;
        box-shadow: 0 2px 6px rgba(0,0,0,.3);
        cursor: pointer;
        font-family: Roboto,Arial,sans-serif;
        font-size: 16px;
        line-height: 38px;
        margin: 8px 0 22px;
        padding: 0 16px;
        text-align: center;
      `;

      centerButton.addEventListener('click', () => {
        mapInstance.setCenter({ lat: 13.0827, lng: 80.2707 });
        mapInstance.setZoom(13);
      });

      mapInstance.controls[window.google.maps.ControlPosition.TOP_CENTER].push(centerButton);

      // Add click listener for location selection
      if (onLocationSelect) {
        mapInstance.addListener('click', (event: any) => {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();
          onLocationSelect(lat, lng);
        });
      }

      setMap(mapInstance);
      setIsLoaded(true);
    } catch (err) {
      console.error('Map initialization error:', err);
      setError('Map could not load. Check API key or connection.');
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return '#ef4444';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#10b981';
      default: return '#6b7280';
    }
  };

  const getRiskBgColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'High': return '#dc2626';
      case 'Medium': return '#d97706';
      case 'Low': return '#059669';
      default: return '#4b5563';
    }
  };

  if (error) {
    return (
      <div className="h-[500px] bg-gray-100 dark:bg-gray-800 rounded-lg border dark:border-gray-700 flex items-center justify-center">
        <div className="text-center p-6">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Map Display Issue
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {error}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        ref={mapRef}
        id="map"
        className="h-[500px] w-full rounded-lg border dark:border-gray-700"
        style={{ height: '500px' }}
      />
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 dark:bg-gray-800/90 rounded-lg">
          <div className="text-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-gray-600 dark:text-gray-300">Loading map...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default GoogleMap;