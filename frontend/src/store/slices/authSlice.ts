import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { extractAuthUserFromToken, isTokenExpired } from '@/lib/jwt';
import type { AuthUser } from '@/types/auth.types';

const TOKEN_STORAGE_KEY = 'linksphere_access_token';
const NAMES_BY_ID_KEY = 'linksphere_names_by_id';
const NAMES_BY_EMAIL_KEY = 'linksphere_names_by_email';
const LIKED_POSTS_KEY = 'linksphere_liked_posts_by_user';

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  namesById: Record<string, string>;
  namesByEmail: Record<string, string>;
  likedPostIdsByUser: Record<string, number[]>;
}

function readJsonRecord<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonRecord(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues
  }
}

function loadInitialState(): AuthState {
  const namesById = readJsonRecord<Record<string, string>>(NAMES_BY_ID_KEY, {});
  const namesByEmail = readJsonRecord<Record<string, string>>(NAMES_BY_EMAIL_KEY, {});
  const likedPostIdsByUser = readJsonRecord<Record<string, number[]>>(LIKED_POSTS_KEY, {});

  let storedToken: string | null = null;
  try {
    storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    storedToken = null;
  }

  if (storedToken && !isTokenExpired(storedToken)) {
    const decoded = extractAuthUserFromToken(storedToken);
    if (decoded) {
      const resolvedName =
        namesById[String(decoded.id)] ||
        (decoded.email ? namesByEmail[decoded.email.toLowerCase()] : undefined) ||
        null;
      return {
        token: storedToken,
        user: { ...decoded, name: resolvedName },
        isAuthenticated: true,
        namesById,
        namesByEmail,
        likedPostIdsByUser,
      };
    }
  }

  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }

  return {
    token: null,
    user: null,
    isAuthenticated: false,
    namesById,
    namesByEmail,
    likedPostIdsByUser,
  };
}

const authSlice = createSlice({
  name: 'auth',
  initialState: loadInitialState(),
  reducers: {
    setSession: (state, action: PayloadAction<{ token: string; name?: string | null }>) => {
      const cleanToken = action.payload.token.trim();
      const decoded = extractAuthUserFromToken(cleanToken, action.payload.name);
      if (!decoded) return;

      const resolvedName =
        action.payload.name ||
        state.namesById[String(decoded.id)] ||
        (decoded.email ? state.namesByEmail[decoded.email.toLowerCase()] : undefined) ||
        null;

      if (resolvedName) {
        state.namesById[String(decoded.id)] = resolvedName;
        if (decoded.email) {
          state.namesByEmail[decoded.email.toLowerCase()] = resolvedName;
        }
        writeJsonRecord(NAMES_BY_ID_KEY, state.namesById);
        writeJsonRecord(NAMES_BY_EMAIL_KEY, state.namesByEmail);
      }

      state.token = cleanToken;
      state.user = { ...decoded, name: resolvedName };
      state.isAuthenticated = true;

      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, cleanToken);
      } catch {
        // ignore
      }
    },

    clearSession: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }
    },

    cacheUserIdentity: (
      state,
      action: PayloadAction<{ userId?: number; email?: string; name: string }>
    ) => {
      const { userId, email, name } = action.payload;
      if (!name.trim()) return;

      if (userId !== undefined) {
        state.namesById[String(userId)] = name;
        writeJsonRecord(NAMES_BY_ID_KEY, state.namesById);
        if (state.user && state.user.id === userId) {
          state.user.name = name;
        }
      }

      if (email) {
        state.namesByEmail[email.toLowerCase()] = name;
        writeJsonRecord(NAMES_BY_EMAIL_KEY, state.namesByEmail);
        if (state.user && state.user.email.toLowerCase() === email.toLowerCase()) {
          state.user.name = name;
        }
      }
    },

    markPostLiked: (state, action: PayloadAction<{ userId: number; postId: number }>) => {
      const key = String(action.payload.userId);
      const current = state.likedPostIdsByUser[key] || [];
      if (!current.includes(action.payload.postId)) {
        state.likedPostIdsByUser[key] = [...current, action.payload.postId];
        writeJsonRecord(LIKED_POSTS_KEY, state.likedPostIdsByUser);
      }
    },

    markPostUnliked: (state, action: PayloadAction<{ userId: number; postId: number }>) => {
      const key = String(action.payload.userId);
      const current = state.likedPostIdsByUser[key] || [];
      state.likedPostIdsByUser[key] = current.filter((id) => id !== action.payload.postId);
      writeJsonRecord(LIKED_POSTS_KEY, state.likedPostIdsByUser);
    },

    clearLikedCacheForUser: (state, action: PayloadAction<number>) => {
      const key = String(action.payload);
      delete state.likedPostIdsByUser[key];
      writeJsonRecord(LIKED_POSTS_KEY, state.likedPostIdsByUser);
    },
  },
});

export const {
  setSession,
  clearSession,
  cacheUserIdentity,
  markPostLiked,
  markPostUnliked,
  clearLikedCacheForUser,
} = authSlice.actions;

export default authSlice.reducer;

