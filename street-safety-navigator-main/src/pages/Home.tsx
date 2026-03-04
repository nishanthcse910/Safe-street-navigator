
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, MapPin, AlertTriangle, Phone, MessageCircle, History, FileText, Map, Siren, UserCog, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import Navigation from '@/components/Navigation';
import { mockCases, mockStats } from '@/data/mockData';

const Home = () => {
  const navigate = useNavigate();

  const stats = [
    { label: 'Total Reports', value: mockStats.totalReports, icon: FileText, color: 'text-primary' },
    { label: 'Solved', value: mockStats.solvedCases, icon: CheckCircle, color: 'text-success' },
    { label: 'Unsolved', value: mockStats.unsolvedCases, icon: XCircle, color: 'text-destructive' },
    { label: 'On Process', value: mockStats.onProcessCases, icon: Clock, color: 'text-warning' },
  ];

  const quickActions = [
    { title: 'Report Case', icon: AlertTriangle, path: '/report', gradient: 'from-destructive/80 to-destructive' },
    { title: 'View Map', icon: Map, path: '/live-map', gradient: 'from-primary/80 to-primary' },
    { title: 'Emergency SOS', icon: Siren, path: '/sos', gradient: 'from-destructive to-warning' },
  ];

  const recentReports = mockCases.slice(0, 4);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Solved': return 'bg-success/20 text-success';
      case 'Unsolved': return 'bg-destructive/20 text-destructive';
      case 'On Process': return 'bg-warning/20 text-warning';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-6 pb-24 space-y-6">
        {/* Greeting */}
        <div className="animate-fade-in" style={{ animationDelay: '0ms' }}>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'} 👋
          </h1>
          <p className="text-muted-foreground mt-1">Stay safe. Stay informed.</p>
        </div>

        {/* Safety Status Card */}
        <Card className="glass dark:glass overflow-hidden animate-fade-in border-primary/20" style={{ animationDelay: '100ms' }}>
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-14 h-14 rounded-full bg-success/20 flex items-center justify-center">
                  <Shield className="w-7 h-7 text-success" />
                </div>
                <div className="absolute inset-0 rounded-full bg-success/20 animate-pulse-ring" />
              </div>
              <div className="flex-1">
                <h2 className="text-lg font-semibold text-foreground">Your Area is Safe</h2>
                <p className="text-sm text-muted-foreground">No recent incidents within 2 km</p>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-success">92%</span>
                <p className="text-xs text-muted-foreground">Safety Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3 animate-fade-in" style={{ animationDelay: '200ms' }}>
          {quickActions.map((action) => (
            <button
              key={action.title}
              onClick={() => navigate(action.path)}
              className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-gradient-to-br ${action.gradient} text-primary-foreground shadow-lg hover:scale-105 transition-transform duration-200 active:scale-95`}
            >
              <action.icon className="w-7 h-7" />
              <span className="text-xs font-semibold whitespace-nowrap">{action.title}</span>
            </button>
          ))}
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3 animate-fade-in" style={{ animationDelay: '300ms' }}>
          {stats.map((stat) => (
            <Card key={stat.label} className="glass dark:glass border-border/50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-secondary flex items-center justify-center`}>
                  <stat.icon className={`w-5 h-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Reports */}
        <div className="animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-foreground">Recent Reports</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/report-history')} className="text-primary text-sm">
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {recentReports.map((report, i) => (
              <Card key={report.id} className="glass dark:glass border-border/50 animate-fade-in" style={{ animationDelay: `${450 + i * 80}ms` }}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-muted-foreground">{report.id}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${getStatusStyle(report.status)}`}>
                          {report.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-foreground truncate">{report.description}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{report.location}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* More Options */}
        <div className="grid grid-cols-2 gap-3 animate-fade-in" style={{ animationDelay: '700ms' }}>
          {[
            { title: 'Path Risk', icon: TrendingUp, path: '/path-input' },
            { title: 'Report History', icon: History, path: '/report-history' },
            { title: 'Contacts', icon: Phone, path: '/emergency' },
            { title: 'Settings', icon: UserCog, path: '/settings' },
          ].map((item) => (
            <Card
              key={item.title}
              className="glass dark:glass border-border/50 cursor-pointer hover:scale-[1.02] transition-transform active:scale-95"
              onClick={() => navigate(item.path)}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <span className="text-sm font-medium text-foreground">{item.title}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Floating Chatbot Button */}
      <div className="fixed bottom-6 right-4 z-50">
        <Button
          onClick={() => navigate('/chatbot')}
          className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 shadow-xl animate-glow"
          size="icon"
        >
          <MessageCircle className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
};

export default Home;
