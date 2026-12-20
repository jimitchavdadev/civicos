export type UserRole =
  | 'CITIZEN'
  | 'TRIAGE_OFFICER'
  | 'DEPT_SUPERVISOR'
  | 'CONTRACTOR'
  | 'ADMIN';

export type RequestCategory = 'ROADS' | 'WATER' | 'LIGHTING' | 'WASTE' | 'PARKS';
export type RequestSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RequestStatus =
  | 'SUBMITTED'
  | 'TRIAGED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'ESCALATED'
  | 'RESOLVED'
  | 'CLOSED'
  | 'REJECTED';

export type WorkOrderStatus = 'ASSIGNED' | 'ACCEPTED' | 'ON_SITE' | 'COMPLETED' | 'CANCELLED';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  departmentId: string | null;
}

export interface DepartmentSummary {
  id: string;
  code: RequestCategory;
  name: string;
  description: string;
  slaDefaultHours: number;
}

export interface CaseEventItem {
  id: string;
  actorRole: string;
  eventType: string;
  summary: string;
  createdAt: string;
}

export interface ServiceRequestItem {
  id: string;
  trackingCode: string;
  title: string;
  description?: string;
  category: RequestCategory;
  severity: RequestSeverity;
  status: RequestStatus;
  latitude: number;
  longitude: number;
  address: string;
  photoUrl?: string | null;
  escalationLevel: number;
  slaDueAt: string;
  resolvedAt?: string | null;
  createdAt: string;
  department?: { id?: string; code: RequestCategory; name: string } | null;
  ward?: { id?: string; code: string; name: string; district?: string } | null;
  workOrders?: WorkOrderItem[];
  events?: CaseEventItem[];
}

export interface WorkOrderItem {
  id: string;
  requestId: string;
  status: WorkOrderStatus;
  instructions: string;
  completionNotes?: string | null;
  evidenceUrl?: string | null;
  scheduledDate?: string | null;
  completedAt?: string | null;
  createdAt: string;
  contractor?: { id: string; fullName: string; email: string };
  request?: Partial<ServiceRequestItem>;
}

export interface AnalyticsSummary {
  totalCases: number;
  openCases: number;
  resolvedCases: number;
  escalatedCases: number;
  openOverdueCases: number;
  slaComplianceRate: number;
  avgResolutionHours: number;
  byDepartment: Array<{
    departmentCode: string;
    departmentName: string;
    totalCases: number;
    openCases: number;
    resolvedCases: number;
    slaComplianceRate: number;
  }>;
  generatedAt: string;
}
