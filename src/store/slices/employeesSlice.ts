import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/lib/axios';
import { Employee, Status } from '@/types';

interface EmployeesState {
    list: Employee[];
    status: Status;
    error: string | null;
}

const initialState: EmployeesState = {
    list: [],
    status: 'idle',
    error: null,
};

export const fetchEmployees = createAsyncThunk(
    'employees/fetchAll',
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get('/employees');
            return res.data;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

export const addEmployee = createAsyncThunk(
    'employees/add',
    async (
        data: { employeeId: string; fullName: string; email: string; department: string },
        { rejectWithValue },
    ) => {
        try {
            const res = await api.post('/employees', data);
            return res.data;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

export const deleteEmployee = createAsyncThunk(
    'employees/delete',
    async (id: string, { rejectWithValue }) => {
        try {
            await api.delete(`/employees/${id}`);
            return id;
        } catch (err: any) {
            return rejectWithValue(err.message);
        }
    },
);

const employeesSlice = createSlice({
    name: 'employees',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // fetch
            .addCase(fetchEmployees.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchEmployees.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.list = action.payload;
            })
            .addCase(fetchEmployees.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload as string;
            })
            // add
            .addCase(addEmployee.pending, (state) => {
                state.error = null;
            })
            .addCase(addEmployee.fulfilled, (state, action) => {
                state.list.unshift(action.payload);
            })
            .addCase(addEmployee.rejected, (state, action) => {
                state.error = action.payload as string;
            })
            // delete
            .addCase(deleteEmployee.fulfilled, (state, action) => {
                state.list = state.list.filter((e) => e._id !== action.payload);
            })
            .addCase(deleteEmployee.rejected, (state, action) => {
                state.error = action.payload as string;
            });
    },
});

export const { clearError } = employeesSlice.actions;
export default employeesSlice.reducer;
