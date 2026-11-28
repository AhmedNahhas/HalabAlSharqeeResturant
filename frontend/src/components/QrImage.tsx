import { useEffect, useState } from 'react'
import { toDataURL } from 'qrcode'

interface QrImageProps {
  value: string
  size?: number
  className?: string
}

export function QrImage({ value, size = 320, className }: QrImageProps) {
  const [src, setSrc] = useState('')

  useEffect(() => {
    let active = true
    toDataURL(value, {
      margin: 1,
      width: size,
      color: { dark: '#191817', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setSrc(url)
      })
      .catch(() => {
        if (active) setSrc('')
      })
    return () => {
      active = false
    }
  }, [value, size])

  if (!src) {
    return (
      <div
        className={`qr-image qr-image--loading ${className ?? ''}`}
        style={{ width: size, height: size }}
        aria-hidden="true"
      />
    )
  }

  return (
    <img
      className={`qr-image ${className ?? ''}`}
      src={src}
      alt="رمز QR للطاولة"
      width={size}
      height={size}
    />
  )
}
