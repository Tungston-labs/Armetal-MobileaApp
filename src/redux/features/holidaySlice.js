import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import holidayService from '../../services/holidayService';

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

// supports both paginated and plain-array responses
const toList = (data) => (Array.isArray(data) ? data : data?.results || []);

// ---------- Thunks ----------

export const fetchHolidays = createAsyncThunk(
    'holidays/fetchAll',
    async ({ page = 1, employee = false } = {}, { rejectWithValue }) => {
        try {
            const { data } = employee
                ? await holidayService.listEmployee(page)
                : await holidayService.list(page);
            return { data, employee };
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load holidays.'));
        }
    }
);

export const fetchHolidayById = createAsyncThunk(
    'holidays/fetchById',
    async (id, { rejectWithValue }) => {
        try {
            const { data } = await holidayService.getById(id);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to load holiday.'));
        }
    }
);

export const createHoliday = createAsyncThunk(
    'holidays/create',
    async (payload, { rejectWithValue }) => {
        try {
            const { data } = await holidayService.create(payload);
            return data;
        } catch (e) {
            console.log('CREATE HOLIDAY ERROR:', e.response?.status, e.response?.data);
            return rejectWithValue(errorMessage(e, 'Failed to create holiday.'));
        }
    }
);

export const updateHoliday = createAsyncThunk(
    'holidays/update',
    async ({ id, ...payload }, { rejectWithValue }) => {
        try {
            const { data } = await holidayService.update(id, payload);
            return { id, payload, data };
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to update holiday.'));
        }
    }
);

export const deleteHoliday = createAsyncThunk(
    'holidays/delete',
    async (id, { rejectWithValue }) => {
        try {
            await holidayService.remove(id);
            return id;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to delete holiday.'));
        }
    }
);
export const fetchReminders = createAsyncThunk(
    'holidays/fetchReminders',
    async ({ date } = {}, { rejectWithValue }) => {
        try {
            const { data } = await holidayService.listReminders(date);
            return toList(data);
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to fetch reminders.'));
        }
    }
);

export const createReminder = createAsyncThunk(
    'holidays/createReminder',
    async (payload, { rejectWithValue }) => {
        try {
            const { data } = await holidayService.createReminder(payload);
            return data;
        } catch (e) {
            return rejectWithValue(errorMessage(e, 'Failed to create reminder.'));
        }
    }
);

// ---------- Slice ----------

const initialState = {
    items: [],             // HR admin list
    employeeItems: [],     // employee list
    selected: null,
    pagination: { totalItems: 0, totalPages: 1, currentPage: 1, next: null },
    loading: false,        // list loading
    detailLoading: false,
    submitting: false,
    reminders: [],
    remindersLoading: false,
    reminderSubmitting: false,
    reminderError: null,   // create / update / delete
    error: null,
};

const holidaySlice = createSlice({
    name: 'holidays',
    initialState,
    reducers: {
        clearHolidayError: (state) => {
            state.error = null;
        },
        clearSelected: (state) => {
            state.selected = null;
        },
        clearReminderError: (state) => { state.reminderError = null; },
        resetHolidays: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            // list
            .addCase(fetchHolidays.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchHolidays.fulfilled, (state, action) => {
                state.loading = false;
                const { data, employee } = action.payload;
                const results = toList(data);
                const page = data?.current_page || 1;
                const key = employee ? 'employeeItems' : 'items';

                state[key] = page > 1 ? [...state[key], ...results] : results;
                state.pagination = {
                    totalItems: data?.total_items ?? results.length,
                    totalPages: data?.total_pages ?? 1,
                    currentPage: page,
                    next: data?.next ?? null,
                };
            })
            .addCase(fetchHolidays.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })

            // detail
            .addCase(fetchHolidayById.pending, (state) => {
                state.detailLoading = true;
                state.error = null;
            })
            .addCase(fetchHolidayById.fulfilled, (state, action) => {
                state.detailLoading = false;
                state.selected = action.payload;
            })
            .addCase(fetchHolidayById.rejected, (state, action) => {
                state.detailLoading = false;
                state.error = action.payload;
            })

            // create
            .addCase(createHoliday.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(createHoliday.fulfilled, (state, action) => {
                state.submitting = false;
                if (action.payload?.id) {
                    state.items.push(action.payload);
                    state.pagination.totalItems += 1;
                }
            })
            .addCase(createHoliday.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })

            // update
            .addCase(updateHoliday.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(updateHoliday.fulfilled, (state, action) => {
                state.submitting = false;
                const { id, payload, data } = action.payload;
                const updated = data?.id ? data : { id, ...payload };

                const index = state.items.findIndex((h) => h.id === id);
                if (index !== -1) state.items[index] = { ...state.items[index], ...updated };
                if (state.selected?.id === id) state.selected = { ...state.selected, ...updated };
            })
            .addCase(updateHoliday.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })

            // delete
            .addCase(deleteHoliday.pending, (state) => {
                state.submitting = true;
                state.error = null;
            })
            .addCase(deleteHoliday.fulfilled, (state, action) => {
                state.submitting = false;
                state.items = state.items.filter((h) => h.id !== action.payload);
                state.pagination.totalItems = Math.max(0, state.pagination.totalItems - 1);
            })
            .addCase(deleteHoliday.rejected, (state, action) => {
                state.submitting = false;
                state.error = action.payload;
            })
            .addCase(fetchReminders.pending, (state) => {
    state.remindersLoading = true;
    state.reminderError = null;
})
.addCase(fetchReminders.fulfilled, (state, action) => {
    state.remindersLoading = false;
    state.reminders = action.payload;
})
.addCase(fetchReminders.rejected, (state, action) => {
    state.remindersLoading = false;
    state.reminders = [];
    state.reminderError = action.payload;
})
.addCase(createReminder.pending, (state) => {
    state.reminderSubmitting = true;
    state.reminderError = null;
})
.addCase(createReminder.fulfilled, (state) => {
    state.reminderSubmitting = false;
})
.addCase(createReminder.rejected, (state, action) => {
    state.reminderSubmitting = false;
    state.reminderError = action.payload;
});
    },
});

export const { clearHolidayError, clearSelected, clearReminderError, resetHolidays } =
    holidaySlice.actions;

export default holidaySlice.reducer;