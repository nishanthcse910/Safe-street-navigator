
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import Navigation from '@/components/Navigation';
import { MapPin } from 'lucide-react';

const PathInput = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [pathData, setPathData] = useState({
    from: '',
    to: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!pathData.from || !pathData.to) {
      toast({
        title: "Missing information",
        description: "Please enter both starting and destination points.",
        variant: "destructive"
      });
      return;
    }

    // Store path data for risk analysis
    localStorage.setItem('currentPath', JSON.stringify(pathData));
    
    navigate('/path-risk');
  };

  const getCurrentLocation = (field: 'from' | 'to') => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
          setPathData(prev => ({ ...prev, [field]: location }));
          toast({
            title: "Location detected",
            description: `Current location set as ${field === 'from' ? 'starting point' : 'destination'}.`
          });
        },
        (error) => {
          toast({
            title: "Location access denied",
            description: "Please enter the location manually.",
            variant: "destructive"
          });
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto animate-fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Which path are you travelling today?
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300">
              Let us analyze the safety of your route
            </p>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* From Location */}
              <div className="space-y-2">
                <Label htmlFor="from">From *</Label>
                <div className="flex space-x-2">
                  <Input
                    id="from"
                    placeholder="Enter starting location"
                    value={pathData.from}
                    onChange={(e) => setPathData(prev => ({ ...prev, from: e.target.value }))}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => getCurrentLocation('from')}
                    className="px-3"
                    title="Use current location"
                  >
                    <MapPin className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* To Location */}
              <div className="space-y-2">
                <Label htmlFor="to">To *</Label>
                <div className="flex space-x-2">
                  <Input
                    id="to"
                    placeholder="Enter destination"
                    value={pathData.to}
                    onChange={(e) => setPathData(prev => ({ ...prev, to: e.target.value }))}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => getCurrentLocation('to')}
                    className="px-3"
                    title="Use current location"
                  >
                    <MapPin className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Route Suggestions */}
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                  💡 Tips for better analysis
                </h3>
                <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                  <li>• Use specific landmarks or addresses</li>
                  <li>• Include area or district names</li>
                  <li>• GPS coordinates work best for accuracy</li>
                </ul>
              </div>

              {/* Continue Button */}
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">
                Analyze Route Safety
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PathInput;
