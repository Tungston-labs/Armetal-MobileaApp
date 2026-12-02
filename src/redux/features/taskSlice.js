import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import taskService from '../../services/taskService';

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

export const fetchTasks = createAsyncThunk(
    'tasks/fetchAll',
    async ({ date, page = 1 } = {}, { rejectWithValue }) => {
        try {
            const { data } = await taskService.list(date, page);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load tasks.'));
        }
    }
);

export const fetchTaskById = createAsyncThunk(
    'tasks/fetchById',
    async (id, { rejectWithValue }) => {
        try {
            const { data } = await taskService.getById(id);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load task.'));
        }
    }
);

export const createTask = createAsyncThunk(
    'tasks/create',
    async (payload, { rejectWithValue }) => {
        try {
            const { data } = await taskService.create(payload);
            return data;
        } catch (e) {
            console.log('CREATE TASK ERROR:', e.response?.status, e.response?.data);
            return rejectWithValue(errorMessage(e, 'Failed to save task.'));
        }
    }
);

export const updateTask = createAsyncThunk(
    'tasks/update',
    async ({ id, ...payload }, { rejectWithValue }) => {
        try {
            const { data } = await taskService.update(id, payload);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to update task.'));
        }
    }
);

export const deleteTask = createAsyncThunk(
    'tasks/delete',
    async (id, { rejectWithValue }) => {
        try {
            await taskService.remove(id);
            return id;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to delete task.'));
        }
    }
);

// ---------- Slice ----------

const initialState = {
    items: [],
    selected: null,
    pagination: { totalItems: 0, totalPages: 1, currentPage: 1, next: null },
    loading: false,        // list loading
    detailLoading: false,
    submitting: false,     // create / update / delete
    error: null,
};

const taskSlice = createSlice({
    name: 'tasks',
    initialState,
    reducers: {
        clearTaskError: (state) => {
            state.error = null;
        },
        clearSelectedTask: (state) => {
            state.selected = null;
        },
        resetTasks: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            // list
            .addCase(fetchTasks.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTasks.fulfilled, (state, action) => {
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
            .addCase(fetchTasks.rejected, (state, action) => {
                state.loading = false;
                state.items = [];
                state.error = action.payload;
            })

            // detail
            .addCase(fetchTaskById.pending, (state) => {
                state.detailLoading = true;
                state.error = null;
            })
            .addCase(fetchTaskById.fulfilled, (state, action) => {
                state.detailLoading = false;
                state.selected = action.payload;
            })
            .addCase(fetchTaskById.rejected, (state, action) => {
                state.detailLoading = false;
                state.error = action.payload;
            })

            // create
            .addCase(createTask.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(createTask.fulfilled, (state) => {
                state.submitting = false;
            })
            .addCase(createTask.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })

            // update
            .addCase(updateTask.pending, (state) => {
                state.submitting = true;
            })
            .addCase(updateTask.fulfilled, (state, action) => {
                state.submitting = false;
                const updated = action.payload;
                state.items = state.items.map((t) => (String(t.id) === String(updated.id) ? updated : t));
                if (String(state.selected?.id) === String(updated.id)) state.selected = updated;
            })
            .addCase(updateTask.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })

            // delete
            .addCase(deleteTask.pending, (state) => {
                state.submitting = true;
            })
            .addCase(deleteTask.fulfilled, (state, action) => {
                state.submitting = false;
                state.items = state.items.filter((t) => String(t.id) !== String(action.payload));
                state.pagination.totalItems = Math.max(0, state.pagination.totalItems - 1);
            })
            .addCase(deleteTask.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            });
    },
});

export const { clearTaskError, clearSelectedTask, resetTasks } = taskSlice.actions;

export default taskSlice.reducer;