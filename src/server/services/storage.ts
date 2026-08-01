import { MoodType, QuizResult, UserSavedState, WatchlistStatus } from '../../types';

// v2: bumped from v1 because older builds seeded localStorage with 3 fake
// demo watchlist entries by default. Bumping the key makes every browser
// that still has that corrupted v1 data fall back to the real (empty)
// default state below, instead of reading the old fake entries forever.
const STORAGE_KEY = 'rasengan_user_state_v2';
const LEGACY_STORAGE_KEY = 'rasengan_user_state_v1';

const defaultState: UserSavedState = {
  watchlist: [],
  recentlyViewedIds: [],
  favoriteGenres: [],
  favoriteMoods: [],
};

export function getSavedUserState(): UserSavedState {
  try {
    // One-time cleanup: discard the old corrupted key that used to carry
    // 3 fake seeded watchlist entries by default.
    if (localStorage.getItem(LEGACY_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    return JSON.parse(raw);
  } catch (e) {
    console.warn('LocalStorage error, returning default state:', e);
    return defaultState;
  }
}

export function saveUserState(state: UserSavedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('LocalStorage save failed:', e);
  }
}

export function toggleWatchlistAnime(animeId: string, status: WatchlistStatus): UserSavedState {
  const currentState = getSavedUserState();
  const existingIndex = currentState.watchlist.findIndex((w) => w.animeId === animeId);

  if (existingIndex >= 0) {
    if (currentState.watchlist[existingIndex].status === status) {
      // Remove if same status clicked again
      currentState.watchlist.splice(existingIndex, 1);
    } else {
      // Update status
      currentState.watchlist[existingIndex].status = status;
    }
  } else {
    // Add new
    currentState.watchlist.push({
      animeId,
      status,
      addedAt: new Date().toISOString(),
    });
  }

  saveUserState(currentState);
  return currentState;
}

export function addRecentlyViewed(animeId: string): UserSavedState {
  const currentState = getSavedUserState();
  const filtered = currentState.recentlyViewedIds.filter((id) => id !== animeId);
  currentState.recentlyViewedIds = [animeId, ...filtered].slice(0, 10);
  saveUserState(currentState);
  return currentState;
}

export function saveQuizResult(result: QuizResult): UserSavedState {
  const currentState = getSavedUserState();
  currentState.quizResult = result;
  saveUserState(currentState);
  return currentState;
}