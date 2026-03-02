'use client';
import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployeeSummary } from '@/store/slices/attendanceSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import PageHeader from '@/components/PageHeader';
import LoadingSpinner from '@/components/LoadingSpinner';
import Badge from '@/components/Badge';
import StatCard from '@/components/StatCard';
import { CalendarCheck, UserX, Calendar, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';

export default function EmployeeDetailPage() {
    const { id } = useParams<{ id: string }>();
    const dispatch = useAppDispatch();
    const { summary, summaryStatus } = useAppSelector((s) => s.attendance);
    const { list: employees } = useAppSelector((s) => s.employees);
    const employee = employees.find((e) => e._id === id);
    const router = useRouter();

    useEffect(() => {
        if (!employee) dispatch(fetchEmployees());
        dispatch(fetchEmployeeSummary(id));
    }, [id]);

    if (summaryStatus === 'loading') return <LoadingSpinner text="Loading employee data..." />;

    return (
        <div>
            <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 mb-4 transition-colors"
            >
                <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <PageHeader
                title={employee?.fullName || 'Employee Details'}
                subtitle={`${employee?.employeeId} · ${employee?.email}`}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <StatCard title="Total Present" value={summary?.totalPresent || 0} icon={CalendarCheck} color="green" />
                <StatCard title="Total Absent" value={summary?.totalAbsent || 0} icon={UserX} color="red" />
                <StatCard title="Total Days Marked" value={summary?.totalDays || 0} icon={Calendar} color="blue" />
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100">
                    <h2 className="font-semibold text-gray-900">Attendance History</h2>
                </div>
                {!summary?.records?.length ? (
                    <p className="text-sm text-gray-400 text-center py-10">No attendance records found.</p>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase">Date</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {summary.records.map((rec) => (
                                <tr key={rec._id} className="hover:bg-gray-50">
                                    <td className="px-5 py-3 text-sm text-gray-700">
                                        {format(new Date(rec.date + 'T00:00:00'), 'EEEE, MMM dd yyyy')}
                                    </td>
                                    <td className="px-5 py-3">
                                        <Badge
                                            label={rec.status}
                                            variant={rec.status === 'Present' ? 'success' : 'danger'}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
