/**
 * LiveKit 相关的 TypeScript 类型定义扩展
 */

// 扩展 LiveKit Participant 类型，添加可能缺少的属性
declare module 'livekit-client' {
  interface Participant {
    // 扩展音频级别属性（如果 SDK 中没有）
    audioLevel?: number;
    // 扩展说话状态（如果 SDK 中没有）
    isSpeaking?: boolean;
  }
}

// 项目全局类型定义
export interface RoomConnectionConfig {
  url: string;
  token: string;
  roomName: string;
  userId: string;
  displayName: string;
  isSpeaker: boolean;
}

export interface AudioRoomProps {
  url: string;
  token: string;
  roomName: string;
  userId: string;
  displayName: string;
  isSpeaker: boolean;
  onLeave: () => void;
  onApplySpeak?: () => Promise<void>;
  onDowngradeAudience?: () => Promise<void>;
}

export interface ParticipantInfo {
  identity: string;
  name?: string;
  isSpeaking: boolean;
  isMuted: boolean;
  isHost: boolean;
  audioLevel: number;
}