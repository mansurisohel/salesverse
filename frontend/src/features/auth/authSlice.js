import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api/axios';

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const registerUser = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', userData);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await api.post('/auth/logout');
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

// Called once on app boot to restore session from the stored token
export const fetchCurrentUser = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    organization: null,
    accessToken: localStorage.getItem('accessToken'),
    isAuthenticated: false,   // always start false — fetchCurrentUser confirms it
    loading: false,
    initializing: true,       // true until fetchCurrentUser completes (or is skipped)
    error: null,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.organization = action.payload.organization;
      state.accessToken = action.payload.accessToken;
      state.isAuthenticated = true;
      if (action.payload.accessToken) {
        localStorage.setItem('accessToken', action.payload.accessToken);
      }
    },
    clearAuth: (state) => {
      state.user = null;
      state.organization = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      localStorage.removeItem('accessToken');
    },
    clearError: (state) => { state.error = null; },
    // Called immediately when there is no token — skip the API call
    finishInitializing: (state) => { state.initializing = false; },
  },
  extraReducers: (builder) => {
    builder
      // ── login ──────────────────────────────────────────────────
      .addCase(loginUser.pending,    (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled,  (state, action) => {
        state.loading        = false;
        state.initializing   = false;
        state.user           = action.payload.user;
        state.organization   = action.payload.organization;
        state.accessToken    = action.payload.accessToken;
        state.isAuthenticated = true;
        localStorage.setItem('accessToken', action.payload.accessToken);
      })
      .addCase(loginUser.rejected,   (state, action) => { state.loading = false; state.error = action.payload; })

      // ── register ───────────────────────────────────────────────
      .addCase(registerUser.pending,    (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled,  (state, action) => {
        state.loading        = false;
        state.initializing   = false;
        state.user           = action.payload.user;
        state.organization   = action.payload.organization;
        state.accessToken    = action.payload.accessToken;
        state.isAuthenticated = true;
        localStorage.setItem('accessToken', action.payload.accessToken);
      })
      .addCase(registerUser.rejected,   (state, action) => { state.loading = false; state.error = action.payload; })

      // ── logout ─────────────────────────────────────────────────
      .addCase(logoutUser.fulfilled, (state) => {
        state.user           = null;
        state.organization   = null;
        state.accessToken    = null;
        state.isAuthenticated = false;
        localStorage.removeItem('accessToken');
      })

      // ── fetchCurrentUser (boot check) ──────────────────────────
      .addCase(fetchCurrentUser.pending,   (state) => { state.initializing = true; })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.initializing    = false;
        state.user            = action.payload.user;
        state.organization    = action.payload.organization || state.organization;
        state.isAuthenticated = true;
      })
      .addCase(fetchCurrentUser.rejected,  (state) => {
        state.initializing    = false;
        state.isAuthenticated = false;
        state.user            = null;
        state.accessToken     = null;
        localStorage.removeItem('accessToken');
      });
  },
});

export const { setCredentials, clearAuth, clearError, finishInitializing } = authSlice.actions;
export default authSlice.reducer;
