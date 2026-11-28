import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ConnectionActionLogEntry, Person } from '@/types/connection.types';

const ACTION_HISTORY_KEY = 'linksphere_connection_action_history';

interface NetworkCacheState {
  peopleByUserId: Record<string, Person>;
  actionHistory: ConnectionActionLogEntry[];
}

function loadActionHistory(): ConnectionActionLogEntry[] {
  try {
    const raw = localStorage.getItem(ACTION_HISTORY_KEY);
    return raw ? (JSON.parse(raw) as ConnectionActionLogEntry[]) : [];
  } catch {
    return [];
  }
}

const initialState: NetworkCacheState = {
  peopleByUserId: {},
  actionHistory: loadActionHistory(),
};

const networkCacheSlice = createSlice({
  name: 'networkCache',
  initialState,
  reducers: {
    upsertPeople: (state, action: PayloadAction<Person[]>) => {
      for (const person of action.payload) {
        state.peopleByUserId[String(person.userId)] = person;
      }
    },
    recordConnectionAction: (
      state,
      action: PayloadAction<Omit<ConnectionActionLogEntry, 'id' | 'timestamp'>>
    ) => {
      const entry: ConnectionActionLogEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        ...action.payload,
      };
      state.actionHistory = [entry, ...state.actionHistory].slice(0, 20);
      try {
        localStorage.setItem(ACTION_HISTORY_KEY, JSON.stringify(state.actionHistory));
      } catch {
        // ignore
      }
    },
    clearActionHistory: (state) => {
      state.actionHistory = [];
      try {
        localStorage.removeItem(ACTION_HISTORY_KEY);
      } catch {
        // ignore
      }
    },
  },
});

export const { upsertPeople, recordConnectionAction, clearActionHistory } =
  networkCacheSlice.actions;

export default networkCacheSlice.reducer;

