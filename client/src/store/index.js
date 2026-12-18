import { configureStore } from '@reduxjs/toolkit';
import authReducer from './features/auth/authSlice';
import companiesReducer from './features/companies/companiesSlice';
import dashboardReducer from './features/dashboard/dashboardSlice';
import uiReducer from './features/ui/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    companies: companiesReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;