
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Shield } from 'lucide-react';

const Index = () => {
  const [isVisible, setIsVisible] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsVisible(true);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Animation */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div className={`text-center z-10 transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        {/* Logo */}
        <div className="mb-8 animate-bounce">
          <div className="w-24 h-24 mx-auto mb-4 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Shield className="w-12 h-12 text-white" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
          SafeStreet
        </h1>

        {/* Tagline */}
        <p className="text-xl md:text-2xl text-blue-100 mb-12 font-light">
          Your safety, our priority.
        </p>

        {/* Get Started Button */}
        <Button 
          onClick={() => navigate('/home')}
          size="lg"
          className="bg-white text-blue-700 hover:bg-blue-50 text-lg px-8 py-6 rounded-full font-semibold transform hover:scale-105 transition-all duration-200 shadow-2xl"
        >
          Get Started
        </Button>
      </div>

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-3 h-3 bg-white/30 rounded-full animate-ping"></div>
      <div className="absolute bottom-20 right-10 w-2 h-2 bg-white/40 rounded-full animate-ping delay-500"></div>
      <div className="absolute top-1/2 left-5 w-1 h-1 bg-white/50 rounded-full animate-ping delay-1000"></div>
    </div>
  );
};

export default Index;
