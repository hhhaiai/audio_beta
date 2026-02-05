import { TokenResponse } from '@/types/livekit'
import { JoinRoomRequest } from '@/types/livekit'

// 后端 API 地址（可以根据环境变量调整）
const API_BASE_URL = 'http://localhost:8080/api/room'

/**
 * 加入房间 - 获取 LiveKit Token
 */
export async function joinRoom(request: JoinRoomRequest): Promise<TokenResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/join`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Failed to join room:', error)
    throw error
  }
}

/**
 * 申请上麦
 */
export async function applySpeak(userId: string, roomId: string): Promise<{ token: string; isSpeaker: boolean }> {
  const response = await fetch(`${API_BASE_URL}/apply-speak`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, roomId }),
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return await response.json()
}

/**
 * 降级为听众
 */
export async function downgradeToAudience(userId: string, roomId: string): Promise<{ token: string; isSpeaker: boolean }> {
  const response = await fetch(`${API_BASE_URL}/downgrade-audience`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, roomId }),
  })

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }

  return await response.json()
}

/**
 * 调试：直接连接本地 LiveKit (跳过后端)
 */
export function getLocalDemoToken(): { token: string; url: string } {
  // 仅用于本地开发测试
  return {
    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ2aWRlbyI6eyJyb29tSm9pbiI6dHJ1ZSwiY2FuUHVibGlzaCI6dHJ1ZSwiY2FuUHVibGlzaERhdGEiOnRydWUsImNhblN1YnNjcmliZSI6dHJ1ZSwicm9vbSI6ImRlbW8iLCJyb29tQWRtaW4iOnRydWV9LCJpc3MiOiJkZXZrZXkiLCJzdWIiOiJ0ZXN0LXVzZXIiLCJuYW1lIjoiVGVzdCBVc2VyIiwiaWRlbnRpdHkiOiJ0ZXN0LXVzZXIiLCJyb29tIjoiZGVtbyIsImV4cCI6NDg4Mzk4MDAwMH0=.test-signature',
    url: 'ws://localhost:7880'
  }
}
