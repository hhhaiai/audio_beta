import { Room, Participant, RemoteParticipant } from 'livekit-client'

export interface JoinRoomRequest {
  userId: string
  roomId: string
  isSpeaker: boolean
  displayName: string
}

export interface TokenResponse {
  token: string
  wsUrl: string
  roomId: string
  userId: string
  isSpeaker: boolean
}

export interface AudioRoomProps {
  url: string
  token: string
  roomName: string
  userId: string
  displayName: string
  isSpeaker: boolean
  onLeave: () => void
}

export interface ParticipantInfo extends Participant {
  isSpeaking?: boolean
  volume?: number
}

export interface RoomState {
  participants: ParticipantInfo[]
  isConnected: boolean
  isSpeaking: boolean
  localParticipant: Participant | null
}
