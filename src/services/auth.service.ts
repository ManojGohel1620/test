import { ENDPOINTS } from '@/constants/api'
import type { AuthUser, LoginPayload, RegisterPayload } from '@/types/models'
import { http } from '@/services/http-client'

type LoginApiResponse = AuthUser & {
  token?: string
  accessToken?: string
  refreshToken?: string
}

type LocalAuthUserRecord = AuthUser & {
  password: string
}

const LOCAL_AUTH_USERS_KEY = 'pulse-local-auth-users'

function readLocalUsers(): LocalAuthUserRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_AUTH_USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as LocalAuthUserRecord[]
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

function writeLocalUsers(users: LocalAuthUserRecord[]): void {
  try {
    localStorage.setItem(LOCAL_AUTH_USERS_KEY, JSON.stringify(users))
  } catch {
    /* ignore write failures */
  }
}

function upsertLocalUser(record: LocalAuthUserRecord): void {
  const users = readLocalUsers()
  const idx = users.findIndex((u) => u.username === record.username)
  if (idx >= 0) {
    users[idx] = record
  } else {
    users.unshift(record)
  }
  writeLocalUsers(users)
}

function findLocalUser(username: string, password: string): AuthUser | null {
  const matched = readLocalUsers().find(
    (u) => u.username === username && u.password === password,
  )
  if (!matched) return null
  const { password: _password, ...user } = matched
  return user
}

function createLocalToken(username: string): string {
  return `local.${btoa(username)}.${Date.now()}`
}

function readLocalUserFromToken(token: string): AuthUser | null {
  const [prefix, encodedUsername] = token.split('.')
  if (prefix !== 'local' || !encodedUsername) return null

  try {
    const username = atob(encodedUsername)
    const matched = readLocalUsers().find((u) => u.username === username)
    if (!matched) return null
    const { password: _password, ...user } = matched
    return user
  } catch {
    return null
  }
}

export function extractToken(data: LoginApiResponse): string | null {
  return data.accessToken ?? data.token ?? null
}

export async function loginRequest(payload: LoginPayload): Promise<{ user: AuthUser; token: string }> {
  try {
    const { data } = await http.post<LoginApiResponse>(ENDPOINTS.auth.login, {
      username: payload.username,
      password: payload.password,
      expiresInMins: payload.expiresInMins ?? 60,
    })
    const token = extractToken(data)
    if (!token) throw new Error('No token returned from authentication service')
    const { token: _t, accessToken: _a, refreshToken: _r, ...user } = data
    return { user: user as AuthUser, token }
  } catch (error) {
    const localUser = findLocalUser(payload.username, payload.password)
    if (localUser) {
      return { user: localUser, token: createLocalToken(localUser.username) }
    }
    throw error
  }
}

export async function fetchSession(): Promise<AuthUser> {
  const { data } = await http.get<AuthUser>(ENDPOINTS.auth.me)
  return data
}

export async function resolveSessionByToken(token: string): Promise<AuthUser> {
  const localUser = readLocalUserFromToken(token)
  if (localUser) return localUser
  return fetchSession()
}

export async function registerRequest(payload: RegisterPayload): Promise<AuthUser> {
  const users = readLocalUsers()
  const exists = users.some((u) => u.username === payload.username)
  if (exists) {
    throw new Error('Username already exists. Please choose another username.')
  }

  let user: AuthUser

  try {
    const { data } = await http.post<AuthUser>(ENDPOINTS.users.add, {
      firstName: payload.firstName,
      lastName: payload.lastName,
      username: payload.username,
      password: payload.password,
      email: payload.email,
    })
    user = data
  } catch {
    user = {
      id: Date.now(),
      username: payload.username,
      email: payload.email,
      firstName: payload.firstName,
      lastName: payload.lastName,
    }
  }

  upsertLocalUser({
    ...user,
    username: payload.username,
    email: payload.email,
    firstName: payload.firstName,
    lastName: payload.lastName,
    password: payload.password,
  })

  return user
}
