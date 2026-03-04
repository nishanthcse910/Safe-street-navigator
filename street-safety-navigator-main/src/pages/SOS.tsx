
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Navigation from '@/components/Navigation';
import { Phone, Siren } from 'lucide-react';
import { mockEmergencyContacts } from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';

const SOS = () => {
  const { toast } = useToast();
  const [isActivated, setIsActivated] = useState(false);

  const handleSOS = () => {
    setIsActivated(true);
    toast({
      title: '🚨 SOS Activated!',
      description: 'Emergency alert sent to your contacts. Help is on the way.',
    });
    setTimeout(() => setIsActivated(false), 3000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* SOS Button */}
        <div className="flex flex-col items-center justify-center py-8 animate-fade-in">
          <p className="text-muted-foreground mb-6 text-center">Tap the button to send an emergency alert</p>
          <div className="relative">
            {/* Outer pulse rings */}
            <div className={`absolute inset-0 rounded-full ${isActivated ? 'bg-destructive/30' : 'bg-destructive/10'} animate-pulse-ring`} style={{ margin: '-20px' }} />
            <div className={`absolute inset-0 rounded-full ${isActivated ? 'bg-destructive/20' : 'bg-destructive/5'} animate-pulse-ring`} style={{ margin: '-40px', animationDelay: '0.5s' }} />
            <button
              onClick={handleSOS}
              className={`relative w-36 h-36 rounded-full flex flex-col items-center justify-center gap-2 text-destructive-foreground font-bold text-lg shadow-2xl transition-all duration-300 active:scale-90 ${
                isActivated
                  ? 'bg-destructive scale-110'
                  : 'bg-gradient-to-br from-destructive to-destructive/80 hover:scale-105'
              }`}
              style={{
                boxShadow: isActivated
                  ? '0 0 60px hsla(0, 72%, 51%, 0.6)'
                  : '0 0 30px hsla(0, 72%, 51%, 0.3)'
              }}
            >
              <Siren className="w-10 h-10" />
              <span className="text-sm">SOS</span>
            </button>
          </div>
          {isActivated && (
            <p className="mt-6 text-destructive font-semibold animate-fade-in text-center">
              Emergency alert has been sent!
            </p>
          )}
        </div>

        {/* Emergency Contacts */}
        <div className="animate-fade-in" style={{ animationDelay: '200ms' }}>
          <h3 className="text-lg font-semibold text-foreground mb-3">Emergency Contacts</h3>
          <div className="space-y-3">
            {mockEmergencyContacts.map((contact, i) => (
              <Card key={contact.id} className="glass dark:glass border-border/50 animate-fade-in" style={{ animationDelay: `${300 + i * 80}ms` }}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{contact.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{contact.name}</p>
                      <p className="text-xs text-muted-foreground">{contact.number}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-destructive/40 text-destructive hover:bg-destructive/10"
                    onClick={() => window.open(`tel:${contact.number}`)}
                  >
                    <Phone className="w-4 h-4 mr-1" />
                    Call
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SOS;
