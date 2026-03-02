import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/axios';
import { Status } from '@/types';

interface DashboardState {
    totalEmployees: number;
    departments: string[];
    presentToday: number;
    absentToday: number;
    date: string;
    status: Status;
    error: string | null;
}

const initialState: DashboardState = {
    totalEmployees: 0,
    departments: [],
    presentToday: 0,
    absentToday: 0,
    date: '',
    status: 'idle',
    error: null,
};

export const fetchDashboard = createAsyncThunk(
    'dashboard/fetch',
    async (_, { rejectWithValue }) => {
        try {
            const [empStats, attStats] = await Promise.all([
                api.get('/employees/stats'),
                api.get('/attendance/stats'),
            ]);
            return { ...empStats.data, ...attStats.data };
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchDashboard.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchDashboard.fulfilled, (state, action) => {
                state.status = 'succeeded';
                Object.assign(state, action.payload);
            })
            .addCase(fetchDashboard.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            });
    },
});

export default dashboardSlice.reducer;
