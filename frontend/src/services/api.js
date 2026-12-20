
const API_URL = import.meta.env.VITE_API_URL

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

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...fetchOptions,
      headers: {
        ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
    }
  )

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

  return data
}
