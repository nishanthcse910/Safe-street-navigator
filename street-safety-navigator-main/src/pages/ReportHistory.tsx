import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import Navigation from '@/components/Navigation';
import ReportCard, { Report } from '@/components/ReportCard';
import { History, Shield, RefreshCw, Filter } from 'lucide-react';

const REPORT_CATEGORIES = [
  'All',
  'Traffic Violation',
  'Harassment',
  'Suspicious Activity',
  'Unsafe Area'
];

const ReportHistory = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [reports, setReports] = useState<Report[]>([]);
  const [filteredReports, setFilteredReports] = useState<Report[]>([]);
  const [filter, setFilter] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const loadReports = useCallback(() => {
    const storedReports = localStorage.getItem('userReports');
    if (storedReports) {
      const parsed = JSON.parse(storedReports);
      setReports(parsed);
    } else {
      // Initialize with demo data
      const demoReports: Report[] = [
        {
          id: '1',
          type: 'Traffic Violation',
          description: 'Reckless driving observed near the main intersection. The vehicle was speeding and ignoring traffic signals, creating a dangerous situation for pedestrians.',
          location: 'Chennai, Anna Salai',
          date: '2024-01-15',
          time: '14:30',
          riskLevel: 'Medium',
          status: 'Pending',
          coordinates: { lat: 13.1206137, lng: 80.0994083 }
        },
        {
          id: '2',
          type: 'Harassment',
          description: 'Verbal harassment reported near the bus stop. Multiple witnesses present. The individual was making threatening gestures and following people.',
          location: 'Chennai, T. Nagar Bus Stop',
          date: '2024-01-10',
          time: '18:45',
          riskLevel: 'High',
          status: 'Verified',
          coordinates: { lat: 13.0406, lng: 80.2337 }
        },
        {
          id: '3',
          type: 'Suspicious Activity',
          description: 'Unknown person loitering near the ATM for extended periods. Approached multiple people asking unusual questions.',
          location: 'Delhi, CP Metro Station',
          date: '2024-01-08',
          time: '09:20',
          riskLevel: 'Low',
          status: 'Resolved',
          coordinates: { lat: 28.6139, lng: 77.2090 }
        },
        {
          id: '4',
          type: 'Unsafe Area',
          description: 'Poor street lighting in the alley behind the market. Several incidents reported in this area during night hours.',
          location: 'Mumbai, Andheri East',
          date: '2024-01-05',
          time: '21:00',
          riskLevel: 'High',
          status: 'Pending',
          coordinates: { lat: 19.1136, lng: 72.8697 }
        },
        {
          id: '5',
          type: 'Traffic Violation',
          description: 'Illegal parking blocking emergency vehicle access near the hospital entrance.',
          location: 'Bangalore, Koramangala',
          date: '2024-01-03',
          time: '11:15',
          riskLevel: 'Medium',
          status: 'Verified',
          coordinates: { lat: 12.9352, lng: 77.6245 }
        }
      ];
      setReports(demoReports);
      localStorage.setItem('userReports', JSON.stringify(demoReports));
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    if (filter === 'All') {
      setFilteredReports(reports);
    } else {
      setFilteredReports(reports.filter(r => r.type === filter));
    }
  }, [reports, filter]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    await new Promise(resolve => setTimeout(resolve, 800));
    loadReports();
    setAnimationKey(prev => prev + 1);
    setIsRefreshing(false);
    toast({
      title: "Reports refreshed",
      description: "Your report history has been updated."
    });
  };

  const deleteReport = useCallback((reportId: string) => {
    const updatedReports = reports.filter(report => report.id !== reportId);
    setReports(updatedReports);
    localStorage.setItem('userReports', JSON.stringify(updatedReports));
    
    toast({
      title: "Report deleted",
      description: "The report has been removed from your history."
    });
  }, [reports, toast]);

  const viewOnMap = useCallback((report: Report) => {
    if (report.coordinates) {
      localStorage.setItem('mapLocation', JSON.stringify({
        lat: report.coordinates.lat,
        lng: report.coordinates.lng,
        address: report.location
      }));
    }
    navigate('/live-map');
  }, [navigate]);

  const handleFilterChange = (value: string) => {
    setFilter(value);
    setAnimationKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <Card className="max-w-4xl mx-auto animate-fade-in">
          <CardHeader className="space-y-4">
            <CardTitle className="text-2xl font-bold text-center flex items-center justify-center gap-2">
              <History className="w-6 h-6" />
              <span>Report History</span>
            </CardTitle>
            <p className="text-center text-muted-foreground">
              View and manage your submitted safety reports
            </p>
            
            {/* Filter and Refresh Controls */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-2">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <Select value={filter} onValueChange={handleFilterChange}>
                  <SelectTrigger className="w-full sm:w-[200px] bg-background">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent className="bg-popover border border-border">
                    {REPORT_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            {filteredReports.length === 0 ? (
              <div 
                className="text-center py-16 animate-fade-in"
                key="empty-state"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
                  <Shield className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {filter === 'All' ? 'No reports submitted yet' : `No ${filter} reports found`}
                </h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  {filter === 'All' 
                    ? 'Help make your community safer by submitting your first safety report.'
                    : `Try selecting a different category or submit a new ${filter} report.`
                  }
                </p>
                <Button 
                  onClick={() => navigate('/report')}
                  className="bg-primary hover:bg-primary/90 gap-2"
                >
                  <Shield className="w-4 h-4" />
                  Submit Your First Report
                </Button>
              </div>
            ) : (
              <div className="space-y-4" key={animationKey}>
                {filteredReports.map((report, index) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    index={index}
                    onDelete={deleteReport}
                    onViewOnMap={viewOnMap}
                  />
                ))}
                
                {/* Summary */}
                <div className="text-center text-sm text-muted-foreground pt-4">
                  Showing {filteredReports.length} of {reports.length} reports
                </div>
                
                {/* Add New Report Button */}
                <div className="pt-4">
                  <Button 
                    onClick={() => navigate('/report')}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    Submit New Report
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default ReportHistory;
