
const API_URL = import.meta.env.VITE_API_URL

function normalizeMediaUrls(value) {
  if (typeof value === 'string') {
    try {
      const url = new URL(value, API_URL)

      if (url.pathname.startsWith('/media/')) {
        // Docker lokal: gambar dilayani oleh Nginx frontend.
        if (
          url.hostname === 'localhost' &&
          url.port === '8000' &&
          window.location.hostname === 'localhost' &&
          window.location.port === '3000'
        ) {
          return `${window.location.origin}${url.pathname}${url.search}${url.hash}`
        }

        return url.href
      }
    } catch {
      return value
    }

    return value
  }

  if (Array.isArray(value)) {
    return value.map(normalizeMediaUrls)
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        normalizeMediaUrls(item),
      ])
    )
  }

  return value
}

if (!API_URL) {
  throw new Error('VITE_API_URL belum diatur di file .env')
}

export async function apiFetch(endpoint, options = {}) {
  const {
    token,
    headers = {},
    ...fetchOptions
  } = options

  const isFormData = fetchOptions.body instanceof FormData

  async function sendRequest(accessToken) {
    return fetch(`${API_URL}${endpoint}`, {
      ...fetchOptions,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
    })
  }

  let accessToken = token
  let response = await sendRequest(accessToken)

  // Jika access token kedaluwarsa, coba perbarui dengan refresh token.
  if (response.status === 401 && accessToken) {
    const refreshToken = sessionStorage.getItem('refreshToken')

    if (refreshToken) {
      try {
        const refreshResponse = await fetch(
          `${API_URL}/auth/token/refresh/`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh: refreshToken }),
          }
        )

        if (!refreshResponse.ok) {
          throw new Error('Refresh token tidak berlaku.')
        }

        const refreshData = await refreshResponse.json()

        accessToken = refreshData.access
        sessionStorage.setItem('accessToken', accessToken)

        // Ulangi permintaan dengan access token yang baru.
        response = await sendRequest(accessToken)
      } catch {
        sessionStorage.removeItem('accessToken')
        sessionStorage.removeItem('refreshToken')

        window.location.href = '/masuk'
        throw new Error('Sesi login berakhir. Silakan login kembali.')
      }
    }
  }

  if (response.status === 204) {
    return null
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const error = new Error(
      data?.detail || data?.message || 'Terjadi kesalahan pada server.'
    )

    error.status = response.status
    error.data = data

    throw error
  }

  return normalizeMediaUrls(data)
}
