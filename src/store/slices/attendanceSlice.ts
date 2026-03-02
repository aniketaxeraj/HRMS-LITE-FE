import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/axios';
import { Attendance, AttendanceSummary, Status } from '@/types';

interface AttendanceState {
    records: Attendance[];
    summary: AttendanceSummary | null;
    status: Status;
    summaryStatus: Status;
    error: string | null;
    filterDate: string;
    filterEmployeeId: string;
}

const initialState: AttendanceState = {
    records: [],
    summary: null,
    status: 'idle',
    summaryStatus: 'idle',
    error: null,
    filterDate: '',
    filterEmployeeId: '',
};

export const fetchAttendance = createAsyncThunk(
    'attendance/fetchAll',
    async (
        filters: { employeeId?: string; date?: string } = {},
        { rejectWithValue },
    ) => {
        try {
            const params = new URLSearchParams();
            if (filters.employeeId) params.append('employeeId', filters.employeeId);
            if (filters.date) params.append('date', filters.date);
            const res = await api.get(`/attendance?${params.toString()}`);
            return res.data;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

export const markAttendance = createAsyncThunk(
    'attendance/mark',
    async (
        data: { employeeId: string; date: string; status: 'Present' | 'Absent' },
        { rejectWithValue },
    ) => {
        try {
            const res = await api.post('/attendance', data);
            return res.data;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

export const fetchEmployeeSummary = createAsyncThunk(
    'attendance/fetchSummary',
    async (employeeId: string, { rejectWithValue }) => {
        try {
            const res = await api.get(`/attendance/employee/${employeeId}/summary`);
            return res.data;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

const attendanceSlice = createSlice({
    name: 'attendance',
    initialState,
    reducers: {
        setFilterDate: (state, action) => {
            state.filterDate = action.payload;
        },
        setFilterEmployeeId: (state, action) => {
            state.filterEmployeeId = action.payload;
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchAttendance.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchAttendance.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.records = action.payload;
            })
            .addCase(fetchAttendance.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            })
            .addCase(markAttendance.pending, (state) => {
                state.error = null;
            })
            .addCase(markAttendance.fulfilled, (state, action) => {
                state.records.unshift(action.payload);
            })
            .addCase(markAttendance.rejected, (state, action) => {
                state.error = action.payload as string;
            })
            .addCase(fetchEmployeeSummary.pending, (state) => {
                state.summaryStatus = 'loading';
            })
            .addCase(fetchEmployeeSummary.fulfilled, (state, action) => {
                state.summaryStatus = 'succeeded';
                state.summary = action.payload;
            })
            .addCase(fetchEmployeeSummary.rejected, (state, action) => {
                state.summaryStatus = 'failed';
                state.error = action.payload as string;
            });
    },
});

export const { setFilterDate, setFilterEmployeeId, clearError } = attendanceSlice.actions;
export default attendanceSlice.reducer;
