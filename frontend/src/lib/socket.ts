import { io, Socket } from 'socket.io-client'
import { API_BASE_URL } from './config'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    const origin = API_BASE_URL.startsWith('http')
      ? API_BASE_URL.replace(/\/api\/v1\/?$/, '')
      : window.location.origin
    socket = io(origin, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    })
  }
  return socket
}