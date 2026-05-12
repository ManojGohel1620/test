import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import {
  loginRequest,
  registerRequest,
  resolveSessionByToken,
} from '@/services/auth.service'
import type { AuthUser, LoginPayload, RegisterPayload } from '@/types/models'
import { setAuthToken } from '@/services/http-client'
import { getErrorMessage } from '@/utils/error'

type AuthState = {
  user: AuthUser | null
  token: string | null
  status: 'idle' | 'loading' | 'succeeded' | 'failed'
  error: string | null
  rememberSession: boolean
}

const initialState: AuthState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
  rememberSession: true,
}

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: LoginPayload, { rejectWithValue }) => {
    try {
      const result = await loginRequest(payload)
      setAuthToken(result.token)
      return result
    } catch (error: unknown) {
      setAuthToken(null)
      return rejectWithValue(getErrorMessage(error, 'Login failed'))
    }
  },
)

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: RegisterPayload, { rejectWithValue, dispatch }) => {
    try {
      await registerRequest(payload)
      const loginResult = await dispatch(
        loginUser({ username: payload.username, password: payload.password }),
      ).unwrap()
      return loginResult
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Registration failed'))
    }
  },
)

export const bootstrapSession = createAsyncThunk(
  'auth/bootstrap',
  async (_, { getState, rejectWithValue }) => {
    const token = (getState() as { auth: { token: string | null } }).auth.token
    if (!token) {
      setAuthToken(null)
      return null
    }
    setAuthToken(token)
    try {
      const user = await resolveSessionByToken(token)
      return user
    } catch {
      setAuthToken(null)
      return rejectWithValue('session-expired')
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null
      state.token = null
      state.status = 'idle'
      state.error = null
      setAuthToken(null)
    },
    clearError(state) {
      state.error = null
    },
    setRememberSession(state, action: PayloadAction<boolean>) {
      state.rememberSession = action.payload
    },
    hydrateToken(state, action: PayloadAction<{ token: string; user: AuthUser }>) {
      state.token = action.payload.token
      state.user = action.payload.user
      setAuthToken(action.payload.token)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Login failed'
        state.token = null
        state.user = null
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Registration failed'
      })
      .addCase(bootstrapSession.fulfilled, (state, action) => {
        if (action.payload) {
          state.user = action.payload
        }
      })
      .addCase(bootstrapSession.rejected, (state) => {
        state.user = null
        state.token = null
        state.status = 'idle'
      })
  },
})

export const { logout, clearError, setRememberSession } = authSlice.actions
export default authSlice.reducer
