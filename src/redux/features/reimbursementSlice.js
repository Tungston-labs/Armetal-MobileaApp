import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import reimbursementService from '../../services/reimbursementService';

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

// ---------- Thunks ----------

export const fetchReimbursements = createAsyncThunk(
    'reimbursements/fetchAll',
    async ({ page = 1, mine = false } = {}, { rejectWithValue }) => {
        try {
            const { data } = mine
                ? await reimbursementService.listMine(page)
                : await reimbursementService.list(page);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load reimbursements.'));
        }
    }
);

export const fetchReimbursementById = createAsyncThunk(
    'reimbursements/fetchById',
    async (id, { rejectWithValue }) => {
        try {
            const { data } = await reimbursementService.getById(id);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load reimbursement.'));
        }
    }
);

export const fetchGroupedReimbursements = createAsyncThunk(
    'reimbursements/fetchGrouped',
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await reimbursementService.grouped();
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load grouped data.'));
        }
    }
);

export const createReimbursement = createAsyncThunk(
    'reimbursements/create',
    async (payload, { rejectWithValue }) => {
        try {
            const { data } = await reimbursementService.create(payload);
            return data;
        } catch (e) {
            console.log('CREATE ERROR:', e.response?.status, e.response?.data);
            return rejectWithValue(errorMessage(e, 'Failed to submit reimbursement.'));
        }
    }
);

export const updateReimbursementStatus = createAsyncThunk(
    'reimbursements/updateStatus',
    async ({ id, status }, { rejectWithValue }) => {
        try {
            const { data } = await reimbursementService.updateStatus(id, status);
            return { id, status, data };
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to update status.'));
        }
    }
);

export const deleteReimbursement = createAsyncThunk(
    'reimbursements/delete',
    async (id, { rejectWithValue }) => {
        try {
            await reimbursementService.deleteMine(id);
            return id;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to delete reimbursement.'));
        }
    }
);

// ---------- Slice ----------

const initialState = {
    items: [],
    selected: null,
    grouped: null,
    pagination: { totalItems: 0, totalPages: 1, currentPage: 1, next: null },
    loading: false,        // list loading
    detailLoading: false,
    submitting: false,     // create / update / delete
    error: null,
};

const reimbursementSlice = createSlice({
    name: 'reimbursements',
    initialState,
    reducers: {
        clearReimbursementError: (state) => {
            state.error = null;
        },
        clearSelected: (state) => {
            state.selected = null;
        },
        resetReimbursements: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            // list
            .addCase(fetchReimbursements.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchReimbursements.fulfilled, (state, action) => {
                state.loading = false;
                // supports both paginated and plain-array responses
                const data = action.payload;
                const results = Array.isArray(data) ? data : data.results || [];
                const page = data.current_page || 1;

                state.items = page > 1 ? [...state.items, ...results] : results;
                state.pagination = {
                    totalItems: data.total_items ?? results.length,
                    totalPages: data.total_pages ?? 1,
                    currentPage: page,
                    next: data.next ?? null,
                };
            })
            .addCase(fetchReimbursements.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // detail
            .addCase(fetchReimbursementById.pending, (state) => {
                state.detailLoading = true;
                state.error = null;
            })
            .addCase(fetchReimbursementById.fulfilled, (state, action) => {
                state.detailLoading = false;
                state.selected = action.payload;
            })
            .addCase(fetchReimbursementById.rejected, (state, action) => {
                state.detailLoading = false;
                state.error = action.payload;
            })

            // grouped
            .addCase(fetchGroupedReimbursements.pending, (state) => {
                state.loading = true;
            })
            .addCase(fetchGroupedReimbursements.fulfilled, (state, action) => {
                state.loading = false;
                state.grouped = action.payload;
            })
            .addCase(fetchGroupedReimbursements.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // create
            .addCase(createReimbursement.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(createReimbursement.fulfilled, (state) => {
                state.submitting = false;
            })
            .addCase(createReimbursement.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })

            // update status
            .addCase(updateReimbursementStatus.pending, (state) => {
                state.submitting = true;
            })
            .addCase(updateReimbursementStatus.fulfilled, (state, action) => {
                state.submitting = false;
                const { id, status } = action.payload;
                const item = state.items.find((r) => r.id === id);
                if (item) item.status = status;
                if (state.selected?.id === id) state.selected.status = status;
            })
            .addCase(updateReimbursementStatus.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })

            // delete
            .addCase(deleteReimbursement.pending, (state) => {
                state.submitting = true;
            })
            .addCase(deleteReimbursement.fulfilled, (state, action) => {
                state.submitting = false;
                state.items = state.items.filter((r) => r.id !== action.payload);
                state.pagination.totalItems = Math.max(0, state.pagination.totalItems - 1);
            })
            .addCase(deleteReimbursement.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            });
    },
});

export const { clearReimbursementError, clearSelected, resetReimbursements } =
    reimbursementSlice.actions;

export default reimbursementSlice.reducer;