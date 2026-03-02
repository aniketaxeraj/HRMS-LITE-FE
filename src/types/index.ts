export interface Employee {
    _id: string;
    employeeId: string;
    fullName: string;
    email: string;
    department: string;
    createdAt: string;
}

export interface Attendance {
    _id: string;
    employeeId: string | Employee;
    date: string;
    status: 'Present' | 'Absent';
    createdAt: string;
}

export interface AttendanceSummary {
    totalPresent: number;
    totalAbsent: number;
    totalDays: number;
    records: Attendance[];
}

export interface DashboardStats {
    totalEmployees: number;
    departments: string[];
    presentToday: number;
    absentToday: number;
    date: string;
}

export type Status = 'idle' | 'loading' | 'succeeded' | 'failed';
