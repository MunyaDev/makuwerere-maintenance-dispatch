export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'manager' | 'staff' | 'resident';
}

export interface StaffUser {
  id: number;
  username: string;
  full_name: string;
}

export type RequestStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type RequestPriority = 'low' | 'medium' | 'high';
export type RequestCategory = 'plumbing' | 'electrical' | 'hvac' | 'structural' | 'appliance' | 'other';

export interface MaintenanceRequest {
  id: number;
  title: string;
  description: string;
  category: RequestCategory;
  status: RequestStatus;
  priority: RequestPriority;
  unit_number: string;
  created_by: number;
  created_by_detail: User;
  assigned_to: number | null;
  assigned_to_detail: StaffUser | null;
  created_at: string;
  updated_at: string;
}
