'use client';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchEmployees, addEmployee, deleteEmployee } from '@/store/slices/employeesSlice';
import PageHeader from '@/components/PageHeader';
import Modal from '@/components/Modal';
import LoadingSpinner from '@/components/LoadingSpinner';
import EmptyState from '@/components/EmptyState';
import ErrorAlert from '@/components/ErrorAlert';
import Badge from '@/components/Badge';
import { Users, Plus, Trash2, Mail, Hash } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Design', 'Sales'];

const initialForm = { employeeId: '', fullName: '', email: '', department: '' };

export default function EmployeesPage() {
    const dispatch = useAppDispatch();
    const { list, status, error } = useAppSelector((s) => s.employees);
    const [isModalOpen, setModalOpen] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [formError, setFormError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (status === 'idle') dispatch(fetchEmployees());
    }, [dispatch, status]);

    const handleSubmit = async () => {
        setFormError('');
        if (!form.employeeId || !form.fullName || !form.email || !form.department) {
            setFormError('All fields are required');
            return;
        }
        setSubmitting(true);
        const result = await dispatch(addEmployee(form));
        setSubmitting(false);
        if (addEmployee.fulfilled.match(result)) {
            toast.success('Employee added successfully');
            setForm(initialForm);
            setModalOpen(false);
        } else {
            setFormError(result.payload as string);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Delete ${name}? This action cannot be undone.`)) return;
        const result = await dispatch(deleteEmployee(id));
        if (deleteEmployee.fulfilled.match(result)) {
            toast.success('Employee deleted');
        } else {
            toast.error('Failed to delete employee');
        }
    };

    return (
        <div>
            <PageHeader
                title="Employees"
                subtitle={`${list.length} total employee${list.length !== 1 ? 's' : ''}`}
                action={
                    <button
                        onClick={() => setModalOpen(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        Add Employee
                    </button>
                }
            />

            {status === 'loading' && <LoadingSpinner text="Loading employees..." />}

            {status === 'failed' && error && <ErrorAlert message={error} />}

            {status === 'succeeded' && list.length === 0 && (
                <EmptyState
                    icon={Users}
                    title="No employees yet"
                    description="Get started by adding your first employee to the system."
                    action={
                        <button
                            onClick={() => setModalOpen(true)}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium"
                        >
                            <Plus className="w-4 h-4" /> Add Employee
                        </button>
                    }
                />
            )}

            {list.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Employee</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">ID</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Email</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Department</th>
                                <th className="text-left text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Joined</th>
                                <th className="text-right text-xs font-semibold text-gray-500 px-5 py-3 uppercase tracking-wide">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {list.map((emp) => (
                                <tr key={emp._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-semibold text-sm shrink-0">
                                                {emp.fullName.charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-sm font-medium text-gray-900">{emp.fullName}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="text-sm text-gray-600 font-mono">{emp.employeeId}</span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="text-sm text-gray-600">{emp.email}</span>
                                    </td>
                                    <td className="px-5 py-4">
                                        <Badge label={emp.department} variant="info" />
                                    </td>
                                    <td className="px-5 py-4">
                                        <span className="text-sm text-gray-500">
                                            {format(new Date(emp.createdAt), 'MMM dd, yyyy')}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        <button
                                            onClick={() => handleDelete(emp._id, emp.fullName)}
                                            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600 transition-colors ml-auto"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Add Employee Modal */}
            <Modal isOpen={isModalOpen} onClose={() => { setModalOpen(false); setFormError(''); setForm(initialForm); }} title="Add New Employee">
                <div className="space-y-4">
                    {formError && <ErrorAlert message={formError} />}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID</label>
                        <input
                            type="text"
                            placeholder="e.g. EMP-001"
                            value={form.employeeId}
                            onChange={(e) => setForm({ ...form, employeeId: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                            type="text"
                            placeholder="John Doe"
                            value={form.fullName}
                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            placeholder="john@company.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                        <select
                            value={form.department}
                            onChange={(e) => setForm({ ...form, department: e.target.value })}
                            className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                        >
                            <option value="">Select department</option>
                            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={() => { setModalOpen(false); setFormError(''); setForm(initialForm); }}
                            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60"
                        >
                            {submitting ? 'Adding...' : 'Add Employee'}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
