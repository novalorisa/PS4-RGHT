
export enum UnitStatus {
  AVAILABLE = 'AVAILABLE',
  RENTED = 'RENTED'
}

export interface RentalSession {
  startTime: number;
  durationMinutes: number;
  location: string;
  customerName: string;
}

export interface PSUnit {
  id: string;
  name: string;
  status: UnitStatus;
  currentSession: RentalSession | null;
  totalEarnings: number;
  history: RentalHistoryItem[];
}

export interface RentalHistoryItem {
  id: string;
  date: string;
  duration: number;
  earnings: number;
  location: string;
}

export const HOURLY_RATE = 35000;
