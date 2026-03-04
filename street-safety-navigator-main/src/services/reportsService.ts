// Shared service for managing reports across the app
export interface Report {
  id: string;
  type: string;
  location: string;
  lat: number;
  lng: number;
  date: string;
  time: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  status: string;
  description?: string;
}

const STORAGE_KEY = 'safestreet_reports';

// Initialize with enhanced dummy data for better heatmap visualization
const initializeReports = (): Report[] => {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const dummyReports: Report[] = [
      {
        id: 'demo-1',
        type: 'Traffic Accident',
        location: 'T. Nagar, Chennai',
        lat: 13.0827,
        lng: 80.2707,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
        riskLevel: 'High',
        status: 'Active',
        description: 'Major traffic accident causing road blockage'
      },
      {
        id: 'demo-2',
        type: 'Road Construction',
        location: 'Anna Salai, Chennai',
        lat: 13.0610,
        lng: 80.2472,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
        riskLevel: 'Medium',
        status: 'Active',
        description: 'Ongoing road construction work'
      },
      {
        id: 'demo-3',
        type: 'Vehicle Breakdown',
        location: 'Vadapalani, Chennai',
        lat: 13.0500,
        lng: 80.2120,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
        riskLevel: 'Low',
        status: 'Resolved',
        description: 'Vehicle breakdown on main road'
      },
      {
        id: 'demo-4',
        type: 'Traffic Congestion',
        location: 'Porur, Chennai',
        lat: 13.0378,
        lng: 80.1565,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
        riskLevel: 'Medium',
        status: 'Active',
        description: 'Heavy traffic congestion during peak hours'
      },
      {
        id: 'demo-5',
        type: 'Road Accident',
        location: 'OMR, Chennai',
        lat: 12.9500,
        lng: 80.1755,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
        riskLevel: 'High',
        status: 'Active',
        description: 'Minor accident causing traffic delays'
      },
      {
        id: 'demo-6',
        type: 'Street Crime',
        location: 'Adyar, Chennai',
        lat: 13.0067,
        lng: 80.2206,
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString('en-US', { hour12: false }).substring(0, 5),
        riskLevel: 'High',
        status: 'Active',
        description: 'Reported theft incident in the area'
      }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dummyReports));
    return dummyReports;
  }
  return JSON.parse(existing);
};

export const reportsService = {
  getAllReports: (): Report[] => {
    return initializeReports();
  },

  addReport: (report: Omit<Report, 'id'>): Report => {
    const reports = initializeReports();
    const newReport: Report = {
      ...report,
      id: Date.now().toString()
    };
    reports.push(newReport);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
    return newReport;
  },

  getReportsNearLocation: (lat: number, lng: number, radiusKm: number = 1): Report[] => {
    const reports = initializeReports();
    return reports.filter(report => {
      const distance = calculateDistance(lat, lng, report.lat, report.lng);
      return distance <= radiusKm;
    });
  },

  calculateSafetyPercentage: (lat: number, lng: number): { percentage: number, riskLevel: 'Safe' | 'Medium' | 'High', nearbyReports: Report[] } => {
    const nearbyReports = reportsService.getReportsNearLocation(lat, lng, 2);
    
    if (nearbyReports.length === 0) {
      return { percentage: 0, riskLevel: 'Safe', nearbyReports: [] };
    }

    const highRiskCount = nearbyReports.filter(r => r.riskLevel === 'High').length;
    const mediumRiskCount = nearbyReports.filter(r => r.riskLevel === 'Medium').length;
    
    let safetyPercentage = 100;
    safetyPercentage -= (highRiskCount * 30); // High risk reduces safety by 30%
    safetyPercentage -= (mediumRiskCount * 15); // Medium risk reduces safety by 15%
    safetyPercentage = Math.max(0, Math.min(100, safetyPercentage));

    let riskLevel: 'Safe' | 'Medium' | 'High' = 'Safe';
    if (safetyPercentage < 40) riskLevel = 'High';
    else if (safetyPercentage < 70) riskLevel = 'Medium';

    return { percentage: safetyPercentage, riskLevel, nearbyReports };
  }
};

// Helper function to calculate distance between two coordinates
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}