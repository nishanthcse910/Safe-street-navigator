
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useTheme } from '@/contexts/ThemeContext';
import Navigation from '@/components/Navigation';
import { Shield, Moon, Sun, Bell, User, MapPin, Clock } from 'lucide-react';

const Settings = () => {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const settingsItems = [
    {
      category: 'Appearance',
      items: [
        {
          icon: theme === 'light' ? Sun : Moon,
          title: 'Dark Mode',
          description: 'Switch between light and dark themes',
          action: (
            <Switch
              checked={theme === 'dark'}
              onCheckedChange={toggleTheme}
            />
          )
        }
      ]
    },
    {
      category: 'Notifications',
      items: [
        {
          icon: Bell,
          title: 'Safety Alerts',
          description: 'Receive notifications about incidents in your area',
          action: <Switch defaultChecked />
        },
        {
          icon: MapPin,
          title: 'Location Updates',
          description: 'Get notified when entering high-risk areas',
          action: <Switch defaultChecked />
        }
      ]
    },
    {
      category: 'Privacy',
      items: [
        {
          icon: User,
          title: 'Anonymous Reporting',
          description: 'Submit reports without revealing your identity',
          action: <Switch defaultChecked />
        },
        {
          icon: MapPin,
          title: 'Location Sharing',
          description: 'Allow SafeStreet to access your location',
          action: <Switch defaultChecked />
        }
      ]
    }
  ];

  const menuItems = [
    {
      title: 'Report History',
      description: 'View your submitted reports',
      icon: Clock,
      action: () => navigate('/report-history')
    },
    {
      title: 'About SafeStreet',
      description: 'Learn more about our mission',
      icon: Shield,
      action: () => navigate('/about')
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-2xl mx-auto animate-fade-in">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-center">
              Settings
            </CardTitle>
            <p className="text-center text-gray-600 dark:text-gray-300">
              Customize your SafeStreet experience
            </p>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {/* Settings Sections */}
            {settingsItems.map((section, sectionIndex) => (
              <div key={section.category}>
                {sectionIndex > 0 && <Separator className="my-6" />}
                
                <h3 className="font-semibold text-lg mb-4">{section.category}</h3>
                
                <div className="space-y-4">
                  {section.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                      <div className="flex items-start space-x-3">
                        <item.icon className="w-5 h-5 mt-1 text-gray-600 dark:text-gray-400" />
                        <div>
                          <h4 className="font-medium">{item.title}</h4>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      {item.action}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <Separator className="my-6" />

            {/* Menu Items */}
            <div className="space-y-3">
              {menuItems.map((item, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full justify-start p-4 h-auto"
                  onClick={item.action}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  <div className="text-left">
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                      {item.description}
                    </div>
                  </div>
                </Button>
              ))}
            </div>

            <Separator className="my-6" />

            {/* App Info */}
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-2">
                <Shield className="w-6 h-6 text-blue-600" />
                <span className="font-semibold text-lg">SafeStreet</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Version 1.0.0
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Your safety, our priority.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex space-x-3">
              <Button
                onClick={() => navigate('/home')}
                variant="outline"
                className="flex-1"
              >
                Back to Home
              </Button>
              <Button
                onClick={() => navigate('/emergency')}
                className="flex-1 bg-red-600 hover:bg-red-700"
              >
                Emergency Contacts
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;
