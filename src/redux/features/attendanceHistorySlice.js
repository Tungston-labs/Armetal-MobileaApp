import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import attendanceHistoryService from '../../services/attendanceHistoryService';

export const fetchAttendanceByDate = createAsyncThunk(
  'attendanceHistory/fetchByDate',
  async (date, { rejectWithValue }) => {
    try {
      const { data } = await attendanceHistoryService.getByDate(date);
      return data;
    } catch (e) {
      const status = e.response?.status;
      console.log('ATTENDANCE ERROR:', status, e.config?.url, e.response?.data || e.message);
      return rejectWithValue(
        e.response?.data?.detail || `Failed to load attendance (${status || 'no response'}).`
      );
    }
  }
);

const initialState = { data: null, loading: false, error: null, requestId: null };

const attendanceHistorySlice = createSlice({
  name: 'attendanceHistory',
  initialState,
  reducers: {
    resetAttendanceHistory: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceByDate.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.data = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchAttendanceByDate.fulfilled, (state, action) => {
        // ignore a slow reply for a date the user has already left
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchAttendanceByDate.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetAttendanceHistory } = attendanceHistorySlice.actions;
export default attendanceHistorySlice.reducer;