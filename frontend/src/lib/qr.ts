import { toDataURL } from 'qrcode'
import { APP_BASE_URL } from './config'

export function tableMenuUrl(token: string): string {
  return `${APP_BASE_URL}/menu?table=${encodeURIComponent(token)}`
}

export async function downloadTableQr(
  token: string,
  tableNumber: number,
): Promise<void> {
  const dataUrl = await toDataURL(tableMenuUrl(token), {
    margin: 1,
    width: 512,
    color: { dark: '#191817', light: '#ffffff' },
  })
  const link = document.createElement('a')
  link.href = dataUrl
  link.download = `table-${tableNumber}-qr.png`
  document.body.appendChild(link)
  link.click()
  link.remove()
}
