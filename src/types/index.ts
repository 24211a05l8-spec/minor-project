export type Role = 'driver' | 'police' | 'hospital';

export interface Vitals {
  heartRate: number;
  bp: string;
  spo2: number;
}

export interface Patient {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  condition: string;
  bloodGroup: string;
  notes?: string;
}

export interface Hospital {
  id: string;
  name: string;
  distance: string;
  beds: number;
  specialty: string;
  coord: [number, number];
}

export interface Mission {
  id: string;
  patient: Patient;
  destination: Hospital;
  status: 'IDLE' | 'ACTIVE' | 'COMPLETED';
  corridorActive: boolean;
  vitals: Vitals;
  currentLocation: [number, number];
  startTime?: Date;
  endTime?: Date;
}
