export type UserRole = 'public' | 'authority';

export type GrievanceCategory = 'water' | 'roads' | 'garbage' | 'electricity' | 'public-safety';

export type UrgencyLevel = 'low' | 'medium' | 'high';

export type GrievanceStatus = 'pending' | 'in-progress' | 'resolved';

export interface Grievance {
  id: string;
  title: string;
  category: GrievanceCategory;
  urgency: UrgencyLevel;
  area: string;
  latitude: number;
  longitude: number;
  status: GrievanceStatus;
  createdAt: string;
}

export interface User {
  email: string;
  role: UserRole;
}

export const CATEGORY_LABELS: Record<GrievanceCategory, string> = {
  water: 'Water',
  roads: 'Roads',
  garbage: 'Garbage',
  electricity: 'Electricity',
  'public-safety': 'Public Safety',
};

export const URGENCY_LABELS: Record<UrgencyLevel, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const STATUS_LABELS: Record<GrievanceStatus, string> = {
  pending: 'Pending',
  'in-progress': 'In Progress',
  resolved: 'Resolved',
};
