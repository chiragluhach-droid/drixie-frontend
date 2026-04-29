export interface Request {
  id: string;
  date: string;
  steps: string[];
  dates: string[];
  currentStep: number;
}

export const requests: Request[] = [
  {
    id: '33XXXXXXXXX6',
    date: 'June 02, 2025',
    steps: ['Request Issued', 'Approved by HOD', 'Approved by Dean', 'Issue Resolved'],
    dates: ['Mon, Jun 02', 'Thu, Jun 05', 'Sat, Jun 07', 'Expected by Mon, Jun 09'],
    currentStep: 2,
  },
  {
    id: '36XXXXXXXXX5',
    date: 'March 23, 2025',
    steps: ['Request Issued', 'Approved by HOD', 'Approved by Dean', 'Issue Resolved'],
    dates: ['Wed, Mar 23', 'Fri, Mar 25', 'Sat, Mar 28', 'Expected by Mon, Mar 29'],
    currentStep: 1,
  },
];
