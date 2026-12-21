export const STORAGE_KEYS = {
  AUTH: 'dolan_student_auth_v1',
  ROUTE: 'dolan_active_route_v1',
  PRACTICE: 'dolan_active_practice_v1',
  LIVE: 'dolan_active_live_v1',
}

export function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  try {
    if (value === null || value === undefined) {
      window.localStorage.removeItem(key)
    } else {
      window.localStorage.setItem(key, JSON.stringify(value))
    }
  } catch {
    // Abaikan error kuota/mode privat agar aplikasi tidak crash.
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key)
  } catch {
    // Abaikan error penyimpanan.
  }
}
