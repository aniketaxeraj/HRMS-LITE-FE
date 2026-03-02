'use client';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchAttendance, markAttendance, setFilterDate, setFilterEmployeeId } from '@/store/slices/attendanceSlice';
import { fetchEmployees } from '@/store/slices/employeesSlice';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import ErrorAlert from '@/components/ErrorAlert';
import Badge from '@/components/Badge';
import { CalendarCheck, Plus, Filter, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function AttendancePage() {
    const dispatch = useAppDispatch();
    const { records, status, error, filterDate, filterEmployeeId } = useAppSelector((s) => s.attendance);
    const { list: employees, status: empStatus } = useAppSelector((s) => s.employees);

    const [isModalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState({
        employeeId: '',
        date: new Date().toISOString().split('T')[0],
        status: 'Present' as 'Present' | 'Absent',
    });
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (empStatus === 'idle') dispatch(fetchEmployees());
        dispatch(fetchAttendance({}));
    }, [dispatch]);

    const applyFilters = () => {
        dispatch(fetchAttendance({
            employeeId: filterEmployeeId || undefined,
            date: filterDate || undefined,
        }));
    };

    const clearFilters = () => {
        dispatch(setFilterDate(''));
        dispatch(setFilterEmployeeId(''));
        dispatch(fetchAttendance({}));
    };

    const handleSubmit = async () => {
        setFormError('');
        if (!form.employeeId || !form.date || !form.status) {
            setFormError('All fields are required');
            return;
        }
        setSubmitting(true);
        const result = await dispatch(markAttendance(form));
        setSubmitting(false);
        if (markAttendance.fulfilled.match(result)) {
            toast.success('Attendance marked successfully');
            setModalOpen(false);
            dispatch(fetchAttendance({
                employeeId: filterEmployeeId || undefined,
                date: filterDate || undefined,
            }));
        } else {
            setFormError(result.payload as string);
        }
    };

    const hasFilters = filterDate || filterEmployeeId;

    return (
        <div>
            <PageHeader
                title="Attendance"
                subtitle="Track and manage daily attendance"
                action={
                    <button
                        onClick={() => setModalOpen(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Mark Attendance
                    </button>
                }
            />

            {/* Filters */}
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 shadow-sm">
                <div className="flex items-end gap-4 flex-wrap">
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-medium text-gray-500 mb-1.5">Filter by Date</label>
                        <input
                            type="date"
                            value={filterDate}
                            onChange={(e) => dispatch(setFilterDate(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-medium text-gray-500 mb-1.5">Filter by Employee</label>
                        <select
                            value={filterEmployeeId}
                            onChange={(e) => dispatch(setFilterEmployeeId(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                            <option value="">All employees</option>
                            {employees.map((emp) => (
                                <option key={emp._id} value={emp._id}>
                                    {emp.fullName} ({emp.employeeId})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={applyFilters}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                            <Filter className="w-4 h-4" /> Apply
                        </button>
                        {hasFilters && (
                            <button
                                onClick={clearFilters}
                                className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                            >
                                <X className="w-4 h-4" /> Clear
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {status === 'loading' && <LoadingSpinner text="Loading attendance records..." />}
            {status === 'failed' && error && <ErrorAlert message={error} />}

            {status === 'succeeded' && records.length === 0 && (
                <EmptyState
                    icon={CalendarCheck}
                    title="No attendance records"
                    description="Start marking attendance for your employees."
                    action={
                        <button
                            onClick={() => setModalOpen(true)}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                        >
                            <Plus className="w-4 h-4" /> Mark Attendance
                        </button>
                    }
                />
            )}

            {records.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 text-xs font-medium text-gray-500">
                        Showing {records.length} record{records.length !== 1 ? 's' : ''}
                    </div>
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Employee</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Department</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Date</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {records.map((rec) => {
                                const emp = typeof rec.employeeId === 'object' ? rec.employeeId as any : null;
                                return (
                                    <tr key={rec._id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-xs shrink-0">
                                                    {emp?.fullName?.charAt(0)?.toUpperCase() || '?'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">{emp?.fullName || 'Unknown'}</p>
                                                    <p className="text-xs text-gray-500">{emp?.employeeId || ''}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4">
                                            {emp?.department ? <Badge label={emp.department} variant="info" /> : '—'}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className="text-sm text-gray-600">
                                                {format(new Date(rec.date + 'T00:00:00'), 'MMM dd, yyyy')}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Badge
                                                label={rec.status}
                                                variant={rec.status === 'Present' ? 'success' : 'danger'}
                                            />
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Mark Attendance Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => { setModalOpen(false); setFormError(''); }}
                title="Mark Attendance"
            >
                <div className="space-y-4">
                    {formError && <ErrorAlert message={formError} />}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Employee</label>
                        <select
                            value={form.employeeId}
                            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        >
                            <option value="">Select employee</option>
                            {employees.map((emp) => (
                                <option key={emp._id} value={emp._id}>
                                    {emp.fullName} — {emp.employeeId}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <input
                            type="date"
                            value={form.date}
                            onChange={(e) => setForm({ ...form, date: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <div className="grid grid-cols-2 gap-3">
                            {(['Present', 'Absent'] as const).map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setForm({ ...form, status: s })}
                                    className={`py-2.5 rounded-lg text-sm font-medium border transition-all ${form.status === s
                                            ? s === 'Present'
                                                ? 'bg-green-50 text-green-700 border-green-300'
                                                : 'bg-red-50 text-red-700 border-red-300'
                                            : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                                        }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={() => { setModalOpen(false); setFormError(''); }}
                            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
                        >
                            {submitting ? 'Saving...' : 'Save Record'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
