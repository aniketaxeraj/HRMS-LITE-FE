'use client';
import { useEffect } from 'react';
import { Users, UserCheck, UserX, Building } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchDashboard } from '@/store/slices/dashboardSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import { fetchAttendance } from '@/store/slices/attendanceSlice';
import StatCard from '@/components/StatCard';
import PageHeader from '@/components/PageHeader';
import LoadingSpinner from '@/components/LoadingSpinner';
import Badge from '@/components/Badge';
import { format } from 'date-fns';

export default function DashboardPage() {
    const dispatch = useAppDispatch();
    const { totalEmployees, departments, presentToday, absentToday, date, status } =
        useAppSelector((s) => s.dashboard);
    const { records } = useAppSelector((s) => s.attendance);
    const { list: employees } = useAppSelector((s) => s.employees);

    useEffect(() => {
        dispatch(fetchDashboard());
        dispatch(fetchEmployees());
        dispatch(fetchAttendance({}));
    }, [dispatch]);

    const today = new Date().toISOString().split('T')[0];
    const todayRecords = records.filter((r) => {
        const empId = typeof r.employeeId === 'object' ? (r.employeeId as any)._id : r.employeeId;
        return r.date === today;
    });

    if (status === 'loading') return <LoadingSpinner text="Loading dashboard..." />;

    return (
        <div>
            <PageHeader
                title="Dashboard"
                subtitle={`Overview for ${date ? format(new Date(date + 'T00:00:00'), 'MMMM dd, yyyy') : 'today'}`}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatCard
                    title="Total Employees"
                    value={totalEmployees}
                    icon={Users}
                    color="blue"
                    subtitle="Active records"
                />
                <StatCard
                    title="Present Today"
                    value={presentToday}
                    icon={UserCheck}
                    color="green"
                    subtitle={date || 'Today'}
                />
                <StatCard
                    title="Absent Today"
                    value={absentToday}
                    icon={UserX}
                    color="red"
                    subtitle={date || 'Today'}
                />
                <StatCard
                    title="Departments"
                    value={departments.length}
                    icon={Building}
                    color="purple"
                    subtitle="Active departments"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Employees */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100">
                        <h2 className="font-semibold text-gray-900">Recent Employees</h2>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {employees.slice(0, 5).map((emp) => (
                            <div key={emp._id} className="px-5 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm">
                                        {emp.fullName.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{emp.fullName}</p>
                                        <p className="text-xs text-gray-500">{emp.employeeId}</p>
                                    </div>
                                </div>
                                <Badge label={emp.department} variant="info" />
                            </div>
                        ))}
                        {employees.length === 0 && (
                            <p className="text-center text-sm text-gray-400 py-8">No employees yet</p>
                        )}
                    </div>
                </div>

                {/* Today's Attendance */}
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100">
                        <h2 className="font-semibold text-gray-900">Today's Attendance</h2>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {todayRecords.slice(0, 5).map((rec) => {
                            const emp = typeof rec.employeeId === 'object' ? rec.employeeId as any : null;
                            return (
                                <div key={rec._id} className="px-5 py-3 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-semibold text-sm">
                                            {emp ? emp.fullName?.charAt(0)?.toUpperCase() : '?'}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{emp?.fullName || 'Unknown'}</p>
                                            <p className="text-xs text-gray-500">{emp?.department || ''}</p>
                                        </div>
                                    </div>
                                    <Badge
                                        label={rec.status}
                                        variant={rec.status === 'Present' ? 'success' : 'danger'}
                                    />
                                </div>
                            );
                        })}
                        {todayRecords.length === 0 && (
                            <p className="text-center text-sm text-gray-400 py-8">No attendance marked today</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
