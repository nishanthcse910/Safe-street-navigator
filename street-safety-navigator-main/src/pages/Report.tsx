
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import Navigation from '@/components/Navigation';
import { Camera, MapPin, Send } from 'lucide-react';
import { reportsService } from '@/services/reportsService';

const Report = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    category: '',
    description: '',
    location: '',
    image: null as File | null
  });

  const categories = ['Traffic Violation', 'Suspicious Activity', 'Harassment', 'Unsafe Area'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFormData(prev => ({ ...prev, image: file }));
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
          setFormData(prev => ({ ...prev, location }));
          toast({ title: 'Location detected', description: 'GPS location has been added to your report.' });
        },
        () => {
          toast({ title: 'Location access denied', description: 'Please enter your location manually.', variant: 'destructive' });
        }
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.category || !formData.description) {
      toast({ title: 'Missing information', description: 'Please fill in all required fields.', variant: 'destructive' });
      return;
    }

    let lat = 0, lng = 0;
    if (formData.location) {
      const coords = formData.location.split(',').map(coord => parseFloat(coord.trim()));
      if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) { lat = coords[0]; lng = coords[1]; }
    }

    const newReport = reportsService.addReport({
      type: formData.category,
      location: formData.location || 'Location not specified',
      lat, lng,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
      riskLevel: Math.random() > 0.5 ? 'Medium' : 'High',
      status: 'Active',
      description: formData.description
    });

    const existingUserReports = JSON.parse(localStorage.getItem('userReports') || '[]');
    existingUserReports.push(newReport);
    localStorage.setItem('userReports', JSON.stringify(existingUserReports));

    toast({ title: 'Report submitted successfully', description: 'Thank you for helping keep our community safe.' });
    navigate('/path-input');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto glass dark:glass border-border/50 animate-fade-in">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-foreground">Report a Case</CardTitle>
            <p className="text-muted-foreground text-sm">Help keep our community safe by reporting incidents</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label className="text-foreground">Category *</Label>
                <Select onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                  <SelectTrigger className="bg-secondary/50 border-border">
                    <SelectValue placeholder="Select incident category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Description *</Label>
                <Textarea
                  placeholder="Describe what happened..."
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="min-h-[100px] bg-secondary/50 border-border"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Location</Label>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Enter location or use GPS"
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    className="flex-1 bg-secondary/50 border-border"
                  />
                  <Button type="button" variant="outline" onClick={getCurrentLocation} className="px-3 border-primary/40 text-primary">
                    <MapPin className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground">Upload Image (Optional)</Label>
                <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors cursor-pointer">
                  <input type="file" id="image" accept="image/*,video/*" onChange={handleImageUpload} className="hidden" />
                  <label htmlFor="image" className="cursor-pointer">
                    <Camera className="w-10 h-10 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {formData.image ? formData.image.name : 'Tap to upload image or video'}
                    </p>
                  </label>
                </div>
              </div>

              <Button type="submit" className="w-full bg-primary text-primary-foreground">
                <Send className="w-4 h-4 mr-2" />
                Submit Report
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Report;
