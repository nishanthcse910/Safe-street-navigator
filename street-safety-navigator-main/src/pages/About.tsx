import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import Navigation from '@/components/Navigation';
import { 
  Shield, 
  MapPin, 
  Bell, 
  Users, 
  Heart,
  Activity,
  ExternalLink,
  Mail,
  FileText,
  Lock,
  Zap,
  Radio
} from 'lucide-react';

interface FeatureItem {
  icon: React.ElementType;
  title: string;
  description: string;
}

const features: FeatureItem[] = [
  {
    icon: Activity,
    title: 'Live Risk Analysis',
    description: 'Real-time safety assessments of your surroundings based on community reports and historical data.'
  },
  {
    icon: MapPin,
    title: 'GPS Tracking',
    description: 'Precise location tracking to provide accurate safety information for your current area.'
  },
  {
    icon: Bell,
    title: 'Emergency Assistance',
    description: 'Quick access to emergency contacts and services when you need help the most.'
  },
  {
    icon: Heart,
    title: 'Women Safety Support',
    description: 'Dedicated features designed to enhance safety for women in public spaces.'
  },
  {
    icon: Users,
    title: 'Community Reporting',
    description: 'Crowdsourced safety reports from users to create a comprehensive safety network.'
  },
  {
    icon: Radio,
    title: 'Real-time Alerts',
    description: 'Instant notifications when entering areas with recent safety concerns.'
  }
];

const About = () => {
  const navigate = useNavigate();
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set());
  const observerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    
    observerRefs.current.forEach((ref, index) => {
      if (ref) {
        const observer = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) {
              setVisibleItems(prev => new Set([...prev, index]));
            } else {
              setVisibleItems(prev => {
                const newSet = new Set(prev);
                newSet.delete(index);
                return newSet;
              });
            }
          },
          { threshold: 0.2, rootMargin: '-50px' }
        );
        observer.observe(ref);
        observers.push(observer);
      }
    });

    return () => {
      observers.forEach(observer => observer.disconnect());
    };
  }, []);

  const setRef = (index: number) => (el: HTMLDivElement | null) => {
    observerRefs.current[index] = el;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Hero Section */}
        <div 
          ref={setRef(0)}
          className={`text-center mb-12 transition-all duration-700 ${
            visibleItems.has(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-3">SafeStreet</h1>
          <p className="text-xl text-primary font-medium mb-2">Your safety, our priority.</p>
          <p className="text-sm text-muted-foreground">Version 1.0.0</p>
        </div>

        {/* Mission Statement */}
        <Card 
          ref={setRef(1)}
          className={`mb-8 overflow-hidden transition-all duration-700 delay-100 ${
            visibleItems.has(1) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="bg-gradient-to-r from-blue-500/10 to-indigo-500/10 p-1">
            <CardContent className="bg-card p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-foreground mb-3">Our Mission</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    SafeStreet empowers communities to report unsafe situations and enhance women's safety 
                    through technology-driven awareness and real-time risk analysis. We believe that everyone 
                    deserves to feel safe in their neighborhoods, and together, we can create safer streets 
                    for all.
                  </p>
                </div>
              </div>
            </CardContent>
          </div>
        </Card>

        {/* Features Section */}
        <div 
          ref={setRef(2)}
          className={`mb-8 transition-all duration-700 delay-200 ${
            visibleItems.has(2) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <h2 className="text-2xl font-bold text-foreground text-center mb-6">Key Features</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <Card 
                key={feature.title}
                ref={setRef(3 + index)}
                className={`transition-all duration-500 hover:shadow-lg ${
                  visibleItems.has(3 + index) 
                    ? 'opacity-100 translate-y-0' 
                    : 'opacity-0 translate-y-8'
                }`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <feature.icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{feature.title}</h3>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Links Section */}
        <Card 
          ref={setRef(10)}
          className={`mb-8 transition-all duration-700 ${
            visibleItems.has(10) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <CardContent className="p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">Resources</h2>
            <div className="space-y-3">
              <a 
                href="#privacy" 
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                    Privacy Policy
                  </h3>
                  <p className="text-sm text-muted-foreground">How we protect your data</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </a>

              <Separator />

              <a 
                href="#terms" 
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                    Terms of Service
                  </h3>
                  <p className="text-sm text-muted-foreground">Usage terms and conditions</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </a>

              <Separator />

              <a 
                href="mailto:support@safestreet.app" 
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground group-hover:text-primary transition-colors">
                    Contact Support
                  </h3>
                  <p className="text-sm text-muted-foreground">support@safestreet.app</p>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Footer Actions */}
        <div 
          ref={setRef(11)}
          className={`flex flex-col sm:flex-row gap-3 transition-all duration-700 ${
            visibleItems.has(11) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <Button
            onClick={() => navigate('/home')}
            variant="outline"
            className="flex-1"
          >
            Back to Home
          </Button>
          <Button
            onClick={() => navigate('/report')}
            className="flex-1 bg-primary hover:bg-primary/90"
          >
            Submit a Report
          </Button>
        </div>

        {/* Copyright */}
        <div 
          ref={setRef(12)}
          className={`text-center mt-8 py-6 transition-all duration-700 ${
            visibleItems.has(12) ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p className="text-sm text-muted-foreground">
            © 2024 SafeStreet. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground/70 mt-1">
            Made with ❤️ for safer communities
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
