import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authAPI from '../../Api/Auth';
import Cookies from 'js-cookie';

// ✅ Safe parse helper — handles null, "undefined", or invalid JSON
const safeParseUser = () => {
  try {
    const raw = localStorage.getItem('user');
    if (!raw || raw === 'undefined') return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

/* ================= REGISTER ================= */
export const register = createAsyncThunk(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authAPI.register(data);
      return res;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/* ================= LOGIN ================= */
export const login = createAsyncThunk(
  'auth/login',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authAPI.login(data);

      if (res.token) {
        Cookies.set('token', res.token, {
          expires: 7,
          secure: false,
          sameSite: 'strict',
        });
      }

      if (res.user) {
        localStorage.setItem('user', JSON.stringify(res.user)); // ✅ only save if user exists
      }

      return res;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/* ================= VERIFY OTP ================= */
export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authAPI.verifyOtp(data);

      if (res.token) {
        Cookies.set('token', res.token, {
          expires: 7,
          secure: false,
          sameSite: 'strict',
        });
      }

      if (res.user) {
        localStorage.setItem('user', JSON.stringify(res.user)); // ✅ only save if user exists
      }

      return res;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/* ================= RESEND OTP ================= */
export const resendOtp = createAsyncThunk(
  'auth/resendOtp',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authAPI.resendOtp(data);
      return res;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/* ================= LOGOUT ================= */
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const token = Cookies.get('token');
      await authAPI.logout(token);

      Cookies.remove('token');
      localStorage.removeItem('user'); // ✅ clear user
      return true;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/* ================= SLICE ================= */
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: safeParseUser(), // ✅ safe parse on refresh
    token: Cookies.get('token') || null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* REGISTER */
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* LOGIN */
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user || null;
        state.token = action.payload.token || null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* VERIFY OTP */
      .addCase(verifyOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyOtp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
      })
      .addCase(verifyOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* RESEND OTP */
      .addCase(resendOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(resendOtp.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(resendOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* LOGOUT */
      .addCase(logout.fulfilled, (state) => {
        state.user = null;
        state.token = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;