
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import GoogleMapSelector from '@/components/GoogleMapSelector';
import { MapPin, Save } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MapInput = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedLocation, setSelectedLocation] = useState<{
    lat: number;
    lng: number;
    address: string;
  } | null>(null);
  const [googleMapsApiKey, setGoogleMapsApiKey] = useState('');

  const handleLocationSelect = (location: { lat: number; lng: number; address: string }) => {
    setSelectedLocation(location);
    toast({
      title: "Location Selected",
      description: "Location has been saved for your report.",
    });
  };

  const handleSaveLocation = () => {
    if (selectedLocation) {
      localStorage.setItem('selectedLocation', JSON.stringify(selectedLocation));
      toast({
        title: "Location Saved",
        description: "You can now proceed with your report.",
      });
      navigate('/report');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto animate-fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center flex items-center justify-center space-x-2">
              <MapPin className="w-6 h-6" />
              <span>Select Location</span>
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300">
              Choose the location for your safety report
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {!googleMapsApiKey && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  Google Maps API Key Required
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                  To use the interactive map, please enter your Google Maps API key. 
                  You can get one from <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="underline">Google Cloud Console</a>
                </p>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter your Google Maps API key..."
                    value={googleMapsApiKey}
                    onChange={(e) => setGoogleMapsApiKey(e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    onClick={() => {
                      if (googleMapsApiKey.trim()) {
                        toast({
                          title: "API Key Set",
                          description: "You can now use the map features.",
                        });
                      }
                    }}
                    disabled={!googleMapsApiKey.trim()}
                  >
                    Set Key
                  </Button>
                </div>
              </div>
            )}

            <GoogleMapSelector
              onLocationSelect={handleLocationSelect}
              apiKey={googleMapsApiKey}
            />

            {selectedLocation && (
              <div className="flex justify-center space-x-4">
                <Button
                  onClick={() => navigate(-1)}
                  variant="outline"
                >
                  Back
                </Button>
                <Button
                  onClick={handleSaveLocation}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save & Continue
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MapInput;
