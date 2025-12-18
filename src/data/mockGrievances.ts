import { Grievance } from '@/types/grievance';

export const mockGrievances: Grievance[] = [
  {
    id: 'GRV-001',
    title: 'Water pipeline leakage near main road',
    category: 'water',
    urgency: 'high',
    area: 'Sector 12, Main Street',
    latitude: 28.6139,
    longitude: 77.2090,
    status: 'pending',
    createdAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'GRV-002',
    title: 'Street lights not working',
    category: 'electricity',
    urgency: 'medium',
    area: 'Gandhi Nagar, Block C',
    latitude: 28.6200,
    longitude: 77.2150,
    status: 'in-progress',
    createdAt: '2024-01-14T14:20:00Z',
  },
  {
    id: 'GRV-003',
    title: 'Garbage not collected for a week',
    category: 'garbage',
    urgency: 'high',
    area: 'Nehru Colony',
    latitude: 28.6050,
    longitude: 77.2200,
    status: 'pending',
    createdAt: '2024-01-14T09:15:00Z',
  },
  {
    id: 'GRV-004',
    title: 'Pothole causing accidents',
    category: 'roads',
    urgency: 'high',
    area: 'Highway Junction',
    latitude: 28.6300,
    longitude: 77.2000,
    status: 'resolved',
    createdAt: '2024-01-13T16:45:00Z',
  },
  {
    id: 'GRV-005',
    title: 'Broken water pump in park',
    category: 'water',
    urgency: 'low',
    area: 'Central Park',
    latitude: 28.6100,
    longitude: 77.2100,
    status: 'pending',
    createdAt: '2024-01-13T11:00:00Z',
  },
  {
    id: 'GRV-006',
    title: 'Illegal parking blocking emergency access',
    category: 'public-safety',
    urgency: 'high',
    area: 'Hospital Road',
    latitude: 28.6250,
    longitude: 77.2250,
    status: 'in-progress',
    createdAt: '2024-01-12T08:30:00Z',
  },
  {
    id: 'GRV-007',
    title: 'Road caved in after rain',
    category: 'roads',
    urgency: 'high',
    area: 'Old Town Market',
    latitude: 28.6080,
    longitude: 77.2050,
    status: 'pending',
    createdAt: '2024-01-12T19:00:00Z',
  },
  {
    id: 'GRV-008',
    title: 'Overflowing sewage drain',
    category: 'water',
    urgency: 'high',
    area: 'Residential Block A',
    latitude: 28.6180,
    longitude: 77.2180,
    status: 'in-progress',
    createdAt: '2024-01-11T12:20:00Z',
  },
  {
    id: 'GRV-009',
    title: 'Transformer making loud noise',
    category: 'electricity',
    urgency: 'medium',
    area: 'Industrial Area',
    latitude: 28.6350,
    longitude: 77.1950,
    status: 'resolved',
    createdAt: '2024-01-11T07:45:00Z',
  },
  {
    id: 'GRV-010',
    title: 'Stray dogs menace in locality',
    category: 'public-safety',
    urgency: 'medium',
    area: 'School Zone, Sector 5',
    latitude: 28.6020,
    longitude: 77.2280,
    status: 'pending',
    createdAt: '2024-01-10T15:30:00Z',
  },
];

export const getGrievanceStats = () => {
  const total = mockGrievances.length;
  const highUrgency = mockGrievances.filter((g) => g.urgency === 'high').length;
  const pending = mockGrievances.filter((g) => g.status === 'pending').length;
  const resolved = mockGrievances.filter((g) => g.status === 'resolved').length;

  return { total, highUrgency, pending, resolved };
};

export const getCategoryData = () => {
  const categories: Record<string, number> = {};
  mockGrievances.forEach((g) => {
    categories[g.category] = (categories[g.category] || 0) + 1;
  });
  return Object.entries(categories).map(([name, value]) => ({ name, value }));
};

export const getLocationData = () => {
  const locations: Record<string, number> = {};
  mockGrievances.forEach((g) => {
    const ward = g.area.split(',')[0];
    locations[ward] = (locations[ward] || 0) + 1;
  });
  return Object.entries(locations).map(([name, value]) => ({ name, value }));
};
