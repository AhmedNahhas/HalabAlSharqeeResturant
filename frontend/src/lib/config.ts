export const APP_BASE_URL =
  (import.meta.env.VITE_APP_BASE_URL as string | undefined) ??
  window.location.origin

export const MENU_ROUTE = '/menu'

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '/api/v1'

export function resolveAssetUrl(path?: string | null): string | undefined {
  if (!path) return undefined
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path
  return path
}
