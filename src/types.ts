export type IssueCategory =
  | 'Printer is not working'
  | 'VPN is not connecting'
  | 'Password reset'
  | 'Internet connectivity issue'
  | 'Email configuration problems'
  | 'Other IT Issue';

export type SupportType =
  | 'Hardware & Devices'
  | 'Network & Security'
  | 'Identity & Access Management'
  | 'Infrastructure & Web'
  | 'Software & Email Services'
  | 'General IT Support';

export interface DiagnosticStep {
  id: number;
  title: string;
  explanation: string;
  isTerminalAction: boolean;
}

export interface DiagnosticResult {
  category: IssueCategory;
  supportType: SupportType;
  confidence: number;
  summary: string;
  steps: DiagnosticStep[];
  tips: string[];
  severity: 'Low' | 'Medium' | 'High';
}

export interface SupportSession {
  id: string;
  timestamp: string;
  userInput: string;
  result: DiagnosticResult;
  completedSteps: number[]; // ids of completed steps
  notes?: string;
  ticketGenerated?: boolean;
}

export interface ITTicket {
  ticketId: string;
  userName: string;
  userEmail: string;
  department: string;
  issueDescription: string;
  category: IssueCategory;
  supportType: SupportType;
  severity: 'Low' | 'Medium' | 'High';
  diagnoseSummary: string;
  attemptsMade: string[];
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
}
