
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import Navigation from '@/components/Navigation';
import GoogleMap from '@/components/GoogleMap';
import { MapPin, Shield, Navigation as NavigationIcon, Search, Layers, Map } from 'lucide-react';
import { reportsService, Report } from '@/services/reportsService';

interface LocationData {
  lat: number;
  lng: number;
  address: string;
  reports: Report[];
  safetyPercentage: number;
  riskLevel: 'Safe' | 'Medium' | 'High';
}

const LiveMap = () => {
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [locationInput, setLocationInput] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 13.0827, lng: 80.2707 });
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [showHeatmap, setShowHeatmap] = useState(false);

  useEffect(() => {
    // Load all reports from the shared service
    const reports = reportsService.getAllReports();
    setAllReports(reports);
    
    // Check if there's a stored location to display
    const storedLocation = localStorage.getItem('mapLocation');
    if (storedLocation) {
      const location = JSON.parse(storedLocation);
      setMapCenter({ lat: location.lat, lng: location.lng });
      analyzeLocationRisk(location.lat, location.lng);
      localStorage.removeItem('mapLocation');
    }
  }, []);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      return;
    }

    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setUserLocation(location);
        setMapCenter({ lat: location.lat, lng: location.lng });
        analyzeLocationRisk(location.lat, location.lng);
        setIsLoadingLocation(false);
      },
      (error) => {
        console.error('Location error:', error);
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const analyzeLocationRisk = (lat: number, lng: number) => {
    const result = reportsService.calculateSafetyPercentage(lat, lng);
    
    setSelectedLocation({
      lat,
      lng,
      address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
      reports: result.nearbyReports,
      safetyPercentage: result.percentage,
      riskLevel: result.riskLevel
    });
  };

  const handleLocationSearch = () => {
    const coords = locationInput.split(',').map(coord => parseFloat(coord.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      setMapCenter({ lat: coords[0], lng: coords[1] });
      analyzeLocationRisk(coords[0], coords[1]);
    }
  };

  const getRiskBadgeColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'Safe': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Medium': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case 'High': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-6xl mx-auto animate-fade-in dark:bg-gray-800/50 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center flex items-center justify-center space-x-2 dark:text-white">
              <MapPin className="w-6 h-6" />
              <span>Live Safety Map</span>
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300">
              Real-time safety information in your area
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Map View Toggle */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium dark:text-white">
                  Map View Mode
                </Label>
                <Button
                  onClick={() => setShowHeatmap(!showHeatmap)}
                  variant={showHeatmap ? "default" : "outline"}
                  size="sm"
                  className="flex items-center space-x-2"
                >
                  {showHeatmap ? (
                    <>
                      <Map className="w-4 h-4" />
                      <span>Show Markers</span>
                    </>
                  ) : (
                    <>
                      <Layers className="w-4 h-4" />
                      <span>Show Heatmap</span>
                    </>
                  )}
                </Button>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {showHeatmap 
                  ? "Viewing safety heatmap - red areas indicate higher risk density"
                  : "Viewing individual report markers - click to see details"
                }
              </p>
            </div>

            {/* Location Input */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
              <Label htmlFor="location-input" className="text-sm font-medium dark:text-white">
                Enter Coordinates (lat, lng)
              </Label>
              <div className="flex space-x-2 mt-2">
                <Input
                  id="location-input"
                  placeholder="e.g., 13.1206137, 80.0994083"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={handleLocationSearch} size="sm">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Risk Analysis */}
            {selectedLocation && (
              <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold dark:text-white">Safety Analysis</h3>
                  <Badge className={getRiskBadgeColor(selectedLocation.riskLevel)}>
                    {selectedLocation.riskLevel} Risk
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                  📍 {selectedLocation.address}
                </p>
                {selectedLocation.reports.length > 0 ? (
                  <p className="text-sm dark:text-gray-300">
                    This area is <strong>{selectedLocation.safetyPercentage}% safe</strong> based on {selectedLocation.reports.length} recent reports.
                  </p>
                ) : (
                  <p className="text-sm text-orange-600 dark:text-orange-400">
                    ⚠️ No record found. Be careful while travelling through this road.
                  </p>
                )}
              </div>
            )}

            {/* Map Container */}
            <GoogleMap 
              center={mapCenter}
              markers={allReports}
              showHeatmap={showHeatmap}
              onLocationSelect={(lat, lng) => {
                analyzeLocationRisk(lat, lng);
              }}
            />

            {/* Map Controls */}
            <div className="mt-4 flex justify-center">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={getCurrentLocation}
                disabled={isLoadingLocation}
                className="bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-white"
              >
                <NavigationIcon className="w-4 h-4 mr-2" />
                {isLoadingLocation ? 'Getting Location...' : 'Use My Location'}
              </Button>
            </div>

            {/* Legend */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border dark:border-gray-700">
              <h3 className="font-semibold mb-3 dark:text-white">
                {showHeatmap ? "Heatmap Legend" : "Map Legend"}
              </h3>
              {showHeatmap ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">Your Location</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-3 bg-gradient-to-r from-green-400 to-red-500 rounded"></div>
                    <span className="text-sm dark:text-gray-300">Risk Density</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">Low Density</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">High Density</span>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">Your Location</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">High Risk</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">Medium Risk</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm dark:text-gray-300">Low Risk</span>
                  </div>
                </div>
              )}
            </div>

            {/* Safety Status */}
            {selectedLocation && (
              <div className={`rounded-lg p-4 border ${
                selectedLocation.riskLevel === 'Safe' 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
                  : selectedLocation.riskLevel === 'Medium'
                  ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
              }`}>
                <div className="flex items-center space-x-3">
                  <Shield className={`w-6 h-6 ${
                    selectedLocation.riskLevel === 'Safe' 
                      ? 'text-green-600 dark:text-green-400' 
                      : selectedLocation.riskLevel === 'Medium'
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-red-600 dark:text-red-400'
                  }`} />
                  <div>
                    <h4 className={`font-semibold ${
                      selectedLocation.riskLevel === 'Safe' 
                        ? 'text-green-800 dark:text-green-200' 
                        : selectedLocation.riskLevel === 'Medium'
                        ? 'text-orange-800 dark:text-orange-200'
                        : 'text-red-800 dark:text-red-200'
                    }`}>
                      Area Risk Level: {selectedLocation.riskLevel}
                    </h4>
                    <p className={`text-sm ${
                      selectedLocation.riskLevel === 'Safe' 
                        ? 'text-green-700 dark:text-green-300' 
                        : selectedLocation.riskLevel === 'Medium'
                        ? 'text-orange-700 dark:text-orange-300'
                        : 'text-red-700 dark:text-red-300'
                    }`}>
                      {selectedLocation.reports.length > 0 
                        ? `Based on ${selectedLocation.reports.length} reports in this area.`
                        : 'No reports found for this location.'
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LiveMap;
