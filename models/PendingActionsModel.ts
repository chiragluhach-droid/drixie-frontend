export interface PendingAction {
  id: string;
  title: string;
  description: string;
  type: 'approval' | 'review' | 'submission' | 'verification';
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  assignedBy: string;
  status: 'pending' | 'in-progress' | 'overdue';
}

export class PendingActionsModel {
  // TODO: Replace with API call to fetch real pending actions
  // API endpoint: GET /user/pending-actions
  static getDummyActions(): PendingAction[] {
    return [
      {
        id: '1',
        title: 'Document Verification Required',
        description: 'Your submitted documents need verification before proceeding with the admission process. Please upload clear copies of all required documents.',
        type: 'verification',
        priority: 'high',
        dueDate: '2024-01-15',
        assignedBy: 'Admission Office',
        status: 'pending'
      },
      {
        id: '2',
        title: 'Fee Payment Pending',
        description: 'Your semester fee payment is pending. Please complete the payment to avoid any late fees or enrollment issues.',
        type: 'submission',
        priority: 'high',
        dueDate: '2024-01-10',
        assignedBy: 'Finance Department',
        status: 'overdue'
      },
      {
        id: '3',
        title: 'Course Registration Review',
        description: 'Your selected courses need review and approval from your academic advisor. Please schedule a meeting to discuss your course selection.',
        type: 'review',
        priority: 'medium',
        dueDate: '2024-01-20',
        assignedBy: 'Academic Advisor',
        status: 'pending'
      },
      {
        id: '4',
        title: 'Scholarship Application Approval',
        description: 'Your scholarship application is under review. Additional documents may be required. Check your email for updates.',
        type: 'approval',
        priority: 'medium',
        dueDate: '2024-01-25',
        assignedBy: 'Scholarship Committee',
        status: 'in-progress'
      },
      {
        id: '5',
        title: 'Hostel Room Allotment',
        description: 'Complete your hostel preference form to get your room allotment for the upcoming semester. Early submission recommended.',
        type: 'submission',
        priority: 'low',
        dueDate: '2024-01-30',
        assignedBy: 'Hostel Administration',
        status: 'pending'
      }
    ];
  }

  static getActionsCount(): { total: number; overdue: number; pending: number; inProgress: number } {
    const actions = this.getDummyActions();
    return {
      total: actions.length,
      overdue: actions.filter(a => a.status === 'overdue').length,
      pending: actions.filter(a => a.status === 'pending').length,
      inProgress: actions.filter(a => a.status === 'in-progress').length
    };
  }
}
