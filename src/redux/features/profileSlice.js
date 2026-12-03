import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import profileService from '../../services/profileService';

const errorMessage = (error, fallback) => {
    const data = error.response?.data;
    if (!data || typeof data === 'string') return fallback;
    if (data.detail) return data.detail;
    return (
        Object.entries(data)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(' ') : msgs}`)
            .join('\n') || fallback
    );
};

// keeps server errors per field, so each one shows under its input
const passwordFieldErrors = (error) => {
    const data = error.response?.data;
    const text = (v) => (Array.isArray(v) ? v.join(' ') : v);
    const errors = {};
    if (data && typeof data === 'object') {
        ['old_password', 'new_password', 'confirm_password'].forEach((field) => {
            if (data[field]) errors[field] = text(data[field]);
        });
    }
    if (!Object.keys(errors).length) {
        errors.general = text(data?.detail) || 'Could not change the password. Please try again.';
    }
    return errors;
};

// supports both paginated and plain-array responses
const toList = (data) => (Array.isArray(data) ? data : data?.results || []);

// ---------- Thunks ----------

export const fetchProfile = createAsyncThunk(
    'profile/fetch',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await profileService.get();
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load profile.'));
        }
    }
);

export const fetchPayslips = createAsyncThunk(
    'profile/fetchPayslips',
    async ({ year } = {}, { rejectWithValue }) => {
        try {
            const res = await profileService.listPayslips(year);
            console.log('PAYSLIPS year:', year, '| status:', res.status, '| data:', JSON.stringify(res.data));
            return toList(res.data);
        } catch (e) {
            console.log('PAYSLIPS ERROR:', e.response?.status, e.response?.data || e.message);
            return rejectWithValue(errorMessage(e, 'Failed to load salary slips.'));
        }
    }
);

export const changePassword = createAsyncThunk(
    'profile/changePassword',
    async (payload, { rejectWithValue }) => {
        try {
            const { data } = await profileService.changePassword(payload);
            return data;
        } catch (e) {
            return rejectWithValue(passwordFieldErrors(e));
        }
    }
);

// ---------- Slice ----------

const initialState = {
    data: null,
    loading: false,
    error: null,

    // payslips
    payslips: [],
    payslipsLoading: false,
    payslipsError: null,

    // change password
    passwordLoading: false,
    passwordErrors: {},
};

const profileSlice = createSlice({
    name: 'profile',
    initialState,
    reducers: {
        clearProfileError: (state) => {
            state.error = null;
        },
        clearPayslipError: (state) => {
            state.payslipsError = null;
        },
        clearPasswordErrors: (state) => {
            state.passwordErrors = {};
        },
        resetProfile: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            // profile
            .addCase(fetchProfile.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProfile.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchProfile.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // payslips
            .addCase(fetchPayslips.pending, (state) => {
                state.payslipsLoading = true;
                state.payslipsError = null;
                state.payslips = []; // don't show the previous year while loading
            })
            .addCase(fetchPayslips.fulfilled, (state, action) => {
                state.payslipsLoading = false;
                state.payslips = action.payload;
            })
            .addCase(fetchPayslips.rejected, (state, action) => {
                state.payslipsLoading = false;
                state.payslips = [];
                state.payslipsError = action.payload;
            })

            // change password
            .addCase(changePassword.pending, (state) => {
                state.passwordLoading = true;
                state.passwordErrors = {};
            })
            .addCase(changePassword.fulfilled, (state) => {
                state.passwordLoading = false;
            })
            .addCase(changePassword.rejected, (state, action) => {
                state.passwordLoading = false;
                state.passwordErrors = action.payload || { general: 'Could not change the password.' };
            });
    },
});

export const { clearProfileError, clearPayslipError, clearPasswordErrors, resetProfile } =
    profileSlice.actions;

export default profileSlice.reducer;