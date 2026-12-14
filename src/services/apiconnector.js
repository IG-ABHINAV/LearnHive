import axios from "axios"

export const axiosInstance = axios.create({ timeout: 25000 })

export async function apiConnector(method, url, bodyData, headers, params) {
  const upload = typeof FormData !== "undefined" && bodyData instanceof FormData
  const response = await axiosInstance({
    method,
    url,
    data: bodyData ?? null,
    headers,
    params,
    ...(upload && { timeout: 180000 }),
  })
  // A static host's SPA fallback may serve index.html with HTTP 200.
  // Never mistake that for a successful API call.
  if (!response.data || typeof response.data !== "object") {
    throw new Error("LearnHive service is unavailable. Please try again later.")
  }
  return response
}
