import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../../services/api';

export const fetchCompanies = createAsyncThunk(
  'companies/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryParams = Object.fromEntries(
        Object.entries(params).filter(([, value]) => value !== '')
      );
      const response = await api.get('/companies', { params: queryParams });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch companies');
    }
  }
);

export const fetchUpcomingDrives = createAsyncThunk(
  'companies/fetchUpcoming',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/companies/upcoming');
      return response.data.companies;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch upcoming drives');
    }
  }
);

export const fetchCompany = createAsyncThunk(
  'companies/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/companies/${id}`);
      return response.data.company;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to fetch company');
    }
  }
);

export const createCompany = createAsyncThunk(
  'companies/create',
  async (data, { rejectWithValue }) => {
    try {
      const response = await api.post('/companies', data);
      return response.data.company;
    } catch (err) {
      return rejectWithValue({
        code: err.response?.data?.code,
        message: err.response?.data?.error || 'Failed to create company',
      });
    }
  }
);

export const updateCompany = createAsyncThunk(
  'companies/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/companies/${id}`, data);
      return response.data.company;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to update company');
    }
  }
);

export const deleteCompany = createAsyncThunk(
  'companies/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/companies/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to delete company');
    }
  }
);

export const addRound = createAsyncThunk(
  'companies/addRound',
  async ({ companyId, data }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/companies/${companyId}/rounds`, data);
      return { companyId, round: response.data.round };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to add round');
    }
  }
);

export const updateRound = createAsyncThunk(
  'companies/updateRound',
  async ({ companyId, roundId, data }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/companies/${companyId}/rounds/${roundId}`, data);
      return { companyId, round: response.data.round };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to update round');
    }
  }
);

export const deleteRound = createAsyncThunk(
  'companies/deleteRound',
  async ({ companyId, roundId }, { rejectWithValue }) => {
    try {
      await api.delete(`/companies/${companyId}/rounds/${roundId}`);
      return { companyId, roundId };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to delete round');
    }
  }
);

export const updateRoundStatus = createAsyncThunk(
  'companies/updateRoundStatus',
  async ({ companyId, roundId, status }, { rejectWithValue }) => {
    try {
      const response = await api.patch(`/companies/${companyId}/rounds/${roundId}/status`, { status });
      return { companyId, round: response.data.round };
    } catch (err) {
      return rejectWithValue(err.response?.data?.error || 'Failed to update round status');
    }
  }
);

const companiesSlice = createSlice({
  name: 'companies',
  initialState: {
    items: [],
    upcoming: [],
    upcomingLoading: false,
    upcomingError: null,
    selectedCompany: null,
    pagination: { page: 1, limit: 20, total: 0, pages: 0 },
    filters: { status: '', type: '', sort: 'createdAt', order: 'desc' },
    isLoading: false,
    isCreating: false,
    isUpdating: false,
    error: null,
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearSelectedCompany: (state) => {
      state.selectedCompany = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    optimisticUpdateRound: (state, action) => {
      const { companyId, roundId, updates } = action.payload;
      const company = state.items.find(c => c._id === companyId);
      if (company) {
        const round = company.rounds?.find(r => r._id === roundId);
        if (round) Object.assign(round, updates);
      }
      if (state.selectedCompany?._id === companyId) {
        const round = state.selectedCompany.rounds?.find(r => r._id === roundId);
        if (round) Object.assign(round, updates);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompanies.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCompanies.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.companies;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchCompanies.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      .addCase(fetchUpcomingDrives.pending, (state) => {
        state.upcomingLoading = true;
        state.upcomingError = null;
      })
      .addCase(fetchUpcomingDrives.fulfilled, (state, action) => {
        state.upcomingLoading = false;
        state.upcoming = action.payload;
      })
      .addCase(fetchUpcomingDrives.rejected, (state, action) => {
        state.upcomingLoading = false;
        state.upcomingError = action.payload;
      })
      .addCase(fetchCompany.fulfilled, (state, action) => {
        state.selectedCompany = action.payload;
      })
      .addCase(createCompany.pending, (state) => {
        state.isCreating = true;
      })
      .addCase(createCompany.fulfilled, (state, action) => {
        state.isCreating = false;
        state.items.unshift(action.payload);
        state.pagination.total += 1;
      })
      .addCase(createCompany.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload?.message || action.payload;
      })
      .addCase(updateCompany.fulfilled, (state, action) => {
        state.isUpdating = false;
        const index = state.items.findIndex(c => c._id === action.payload._id);
        if (index !== -1) state.items[index] = action.payload;
        if (state.selectedCompany?._id === action.payload._id) {
          state.selectedCompany = action.payload;
        }
      })
      .addCase(updateCompany.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      .addCase(deleteCompany.fulfilled, (state, action) => {
        state.items = state.items.filter(c => c._id !== action.payload);
        state.pagination.total -= 1;
      })
      .addCase(addRound.fulfilled, (state, action) => {
        const { companyId, round } = action.payload;
        const company = state.items.find(c => c._id === companyId);
        if (company) {
          company.rounds = [...(company.rounds || []), round];
        }
        if (state.selectedCompany?._id === companyId) {
          state.selectedCompany.rounds = [...(state.selectedCompany.rounds || []), round];
        }
      })
      .addCase(updateRound.fulfilled, (state, action) => {
        const { companyId, round } = action.payload;
        const company = state.items.find(c => c._id === companyId);
        if (company) {
          const idx = company.rounds?.findIndex(r => r._id === round._id);
          if (idx !== -1) company.rounds[idx] = round;
        }
        if (state.selectedCompany?._id === companyId) {
          const idx = state.selectedCompany.rounds?.findIndex(r => r._id === round._id);
          if (idx !== -1) state.selectedCompany.rounds[idx] = round;
        }
      })
      .addCase(deleteRound.fulfilled, (state, action) => {
        const { companyId, roundId } = action.payload;
        const company = state.items.find(c => c._id === companyId);
        if (company) {
          company.rounds = company.rounds?.filter(r => r._id !== roundId);
        }
        if (state.selectedCompany?._id === companyId) {
          state.selectedCompany.rounds = state.selectedCompany.rounds?.filter(r => r._id !== roundId);
        }
      })
      .addCase(updateRoundStatus.fulfilled, (state, action) => {
        const { companyId, round } = action.payload;
        const company = state.items.find(c => c._id === companyId);
        if (company) {
          const idx = company.rounds?.findIndex(r => r._id === round._id);
          if (idx !== -1) company.rounds[idx] = round;
        }
        if (state.selectedCompany?._id === companyId) {
          const idx = state.selectedCompany.rounds?.findIndex(r => r._id === round._id);
          if (idx !== -1) state.selectedCompany.rounds[idx] = round;
        }
      });
  },
});

export const { setFilters, clearSelectedCompany, clearError, optimisticUpdateRound } = companiesSlice.actions;
export default companiesSlice.reducer;