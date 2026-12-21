const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export class ApiError extends Error {
  constructor(message, { status = 0, offline = false } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.offline = offline
  }
}

function isBrowserOffline() {
  return typeof navigator !== 'undefined' && navigator.onLine === false
}

async function request(method, path, { body, token } = {}) {
  if (isBrowserOffline()) {
    throw new ApiError(
      'Tidak ada koneksi internet. Periksa Wi-Fi atau data seluler, lalu coba lagi.',
      { offline: true },
    )
  }

  let response
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    if (isBrowserOffline()) {
      throw new ApiError(
        'Tidak ada koneksi internet. Periksa Wi-Fi atau data seluler, lalu coba lagi.',
        { offline: true },
      )
    }
    throw new ApiError(
      `Tidak bisa terhubung ke API (${API_URL}). Pastikan koneksi internet dan server API sudah berjalan.`,
      { offline: false },
    )
  }

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(
      result?.pesan || `Permintaan gagal (${response.status}).`,
      { status: response.status },
    )
  }
  return result?.data
}

const get = (path, token) => request('GET', path, { token })
const post = (path, body, token) => request('POST', path, { body, token })

export const masukSiswa = (kodeKelas, nis) =>
  post('/mobile/masuk', { kodeKelas, nis })

export const ambilBeranda = (token) =>
  get('/mobile/beranda', token)

export const gabungSesi = (kodeRoom, token) =>
  post('/mobile/sesi/gabung', { kodeRoom }, token)

export const ambilHasilSesi = (sesiId, token) =>
  get(`/mobile/sesi/${sesiId}/hasil`, token)

export const ambilDaftarLatihan = (token) =>
  get('/mobile/latihan', token)

export const mulaiLatihan = (kuisId, token) =>
  post(`/mobile/latihan/${kuisId}/mulai`, {}, token)

export const jawabLatihan = (percobaanId, payload, token) =>
  post(`/mobile/latihan/percobaan/${percobaanId}/jawab`, payload, token)

export const ambilHasilLatihan = (percobaanId, token) =>
  get(`/mobile/latihan/percobaan/${percobaanId}/hasil`, token)

export const ambilPeringkat = (periode = 'minggu', token) =>
  get(`/mobile/peringkat?periode=${encodeURIComponent(periode)}`, token)
