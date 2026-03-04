
export interface MockCase {
  id: string;
  category: string;
  description: string;
  location: string;
  lat: number;
  lng: number;
  timestamp: string;
  status: 'Solved' | 'Unsolved' | 'On Process';
  severity: 'High' | 'Medium' | 'Low';
}

export const mockCases: MockCase[] = [
  {
    id: 'CASE-001',
    category: 'Harassment',
    description: 'Reported verbal harassment near bus stop late evening.',
    location: 'T. Nagar, Chennai',
    lat: 13.0827, lng: 80.2707,
    timestamp: '2026-02-28T21:30:00',
    status: 'Unsolved',
    severity: 'High'
  },
  {
    id: 'CASE-002',
    category: 'Suspicious Activity',
    description: 'Unknown person loitering around residential area after midnight.',
    location: 'Anna Salai, Chennai',
    lat: 13.0610, lng: 80.2472,
    timestamp: '2026-02-27T00:15:00',
    status: 'On Process',
    severity: 'Medium'
  },
  {
    id: 'CASE-003',
    category: 'Traffic Violation',
    description: 'Reckless driving and signal jumping reported multiple times.',
    location: 'Vadapalani, Chennai',
    lat: 13.0500, lng: 80.2120,
    timestamp: '2026-02-26T17:45:00',
    status: 'Solved',
    severity: 'Low'
  },
  {
    id: 'CASE-004',
    category: 'Unsafe Area',
    description: 'Poorly lit street with no CCTV coverage. Multiple incidents reported.',
    location: 'Porur, Chennai',
    lat: 13.0378, lng: 80.1565,
    timestamp: '2026-02-25T19:00:00',
    status: 'On Process',
    severity: 'High'
  },
  {
    id: 'CASE-005',
    category: 'Harassment',
    description: 'Eve-teasing incident near college campus.',
    location: 'OMR, Chennai',
    lat: 12.9500, lng: 80.1755,
    timestamp: '2026-02-24T08:30:00',
    status: 'Unsolved',
    severity: 'High'
  },
  {
    id: 'CASE-006',
    category: 'Suspicious Activity',
    description: 'Unattended bag found near railway station.',
    location: 'Adyar, Chennai',
    lat: 13.0067, lng: 80.2206,
    timestamp: '2026-02-23T14:20:00',
    status: 'Solved',
    severity: 'Medium'
  },
  {
    id: 'CASE-007',
    category: 'Traffic Violation',
    description: 'Overspeeding vehicles near school zone during morning hours.',
    location: 'Nungambakkam, Chennai',
    lat: 13.0569, lng: 80.2425,
    timestamp: '2026-02-22T07:50:00',
    status: 'Unsolved',
    severity: 'Medium'
  },
  {
    id: 'CASE-008',
    category: 'Unsafe Area',
    description: 'Broken streetlights and overgrown vegetation blocking visibility.',
    location: 'Guindy, Chennai',
    lat: 13.0067, lng: 80.2206,
    timestamp: '2026-02-21T22:10:00',
    status: 'On Process',
    severity: 'Low'
  }
];

export const mockStats = {
  totalReports: 128,
  solvedCases: 47,
  unsolvedCases: 52,
  onProcessCases: 29
};

export const mockEmergencyContacts = [
  { id: '1', name: 'Women Helpline', number: '181', icon: '🚺' },
  { id: '2', name: 'Police Control Room', number: '100', icon: '🚔' },
  { id: '3', name: 'Ambulance', number: '108', icon: '🚑' },
  { id: '4', name: 'Fire Department', number: '101', icon: '🚒' },
  { id: '5', name: 'Child Helpline', number: '1098', icon: '👶' },
  { id: '6', name: 'National Emergency', number: '112', icon: '🆘' },
];
