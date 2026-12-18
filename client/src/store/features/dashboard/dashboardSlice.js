import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../services/api';

export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/stats');
      return response.data.stats;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch stats');
    }
  }
);

export const fetchRecentActivity = createAsyncThunk(
  'dashboard/fetchActivity',
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await api.get('/dashboard/activity', { params });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch activity');
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: {
      totalCompanies: 0,
      activeDrives: 0,
      rejectedDrives: 0,
      selectedDrives: 0,
      upcomingThisWeek: 0,
      clearedRounds: 0,
      pendingRounds: 0,
      recentCompanies: [],
    },
    activity: { activities: [], hasMore: false },
    isLoading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDashboardStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchDashboardStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchRecentActivity.fulfilled, (state, action) => {
        state.activity = action.payload;
      });
  },
});

export default dashboardSlice.reducer;