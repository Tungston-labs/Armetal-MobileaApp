import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import teamService, { normalizeTeam } from '../../services/teamService';

export const fetchTeam = createAsyncThunk('team/fetchTeam', async (_, { rejectWithValue }) => {
  try {
    const res = await teamService.myDepartment();
    return normalizeTeam(res.data);
  } catch (err) {
    return rejectWithValue(
      err?.response?.data?.detail ||
        err?.response?.data?.message ||
        (err?.response ? 'Could not load your team.' : 'Network error. Check your connection.')
    );
  }
});

const teamSlice = createSlice({
  name: 'team',
  initialState: { data: null, loading: false, error: null },
  reducers: {
    clearTeam: (state) => {
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeam.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeam.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchTeam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong.';
      });
  },
});

export const { clearTeam } = teamSlice.actions;
export default teamSlice.reducer;