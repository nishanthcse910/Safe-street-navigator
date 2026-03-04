
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';
import { Shield, Settings, ArrowLeft, Sun, Moon, UserCog } from 'lucide-react';

const Navigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const isHome = location.pathname === '/home';

  return (
    <header className="glass dark:glass sticky top-0 z-50 border-b border-border/50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          {!isHome && (
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="p-2 text-foreground">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/home')}>
            <Shield className="w-7 h-7 text-primary" />
            <span className="text-lg font-bold text-foreground">SafeStreet</span>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="sm" onClick={toggleTheme} className="p-2 text-foreground">
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin-login')} className="p-2 text-foreground" title="Admin">
            <UserCog className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => navigate('/settings')} className="p-2 text-foreground">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Navigation;
