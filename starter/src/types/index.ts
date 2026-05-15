export type ProjectStatus = 'planning' | 'in_progress' | 'completed' | 'on_hold';

export interface CoopMember {
  id: string;
  name: string;
  role: 'president' | 'treasurer' | 'secretary' | 'member';
  unitId: string;
  joinDate: string;
  contributionsUpToDate: boolean;
  avatarInitials: string;
  phone: string;
  email: string;
}

export interface CoopUnit {
  id: string;
  number: string;
  floor: number;
  area: number; // m²
  type: 'studio' | '1br' | '2br' | '3br';
  status: 'occupied' | 'available' | 'maintenance';
  ownerId: string;
  monthlyFee: number;
}

export interface CoopProject {
  id: string;
  title: string;
  description: string;
  category: 'infrastructure' | 'security' | 'amenities' | 'maintenance' | 'legal';
  status: ProjectStatus;
  budget: number;
  spent: number;
  startDate: string;
  endDate?: string;
  priority: 'low' | 'medium' | 'high';
  responsibleMemberId: string;
}

export interface CoopContribution {
  id: string;
  memberId: string;
  memberName: string;
  amount: number;
  date: string;
  type: 'monthly_fee' | 'special_fund' | 'project_contribution' | 'penalty';
  projectId?: string;
  status: 'paid' | 'pending' | 'overdue';
  description: string;
}
