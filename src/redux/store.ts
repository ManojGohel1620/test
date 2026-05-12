import { configureStore, combineReducers } from '@reduxjs/toolkit'
import {
  persistReducer,
  persistStore,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist'
import { persistLocalStorage } from '@/redux/persistStorage'
import authReducer from '@/redux/slices/authSlice'
import productsReducer from '@/redux/slices/productsSlice'
import uiReducer from '@/redux/slices/uiSlice'
import { STORAGE_KEYS } from '@/constants/storage-keys'
import { loggerMiddleware } from '@/redux/middleware/loggerMiddleware'
import { setAuthToken } from '@/services/http-client'

const authPersistConfig = {
  key: STORAGE_KEYS.authPersist,
  storage: persistLocalStorage,
  whitelist: ['token', 'user', 'rememberSession'],
}

const persistedAuthReducer = persistReducer(authPersistConfig, authReducer)

const rootReducer = combineReducers({
  auth: persistedAuthReducer,
  products: productsReducer,
  ui: uiReducer,
})

export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(loggerMiddleware),
})

/** Keeps axios Authorization aligned with Redux token updates */
store.subscribe(() => {
  setAuthToken(store.getState().auth.token)
})

export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
