import React from 'react'
import { ParticipantInfo } from '@/types/livekit'

interface ParticipantListProps {
  participants: ParticipantInfo[]
  localParticipant: any
  isSpeaker: boolean
}

/**
 * ParticipantList - 显示房间内所有参与者列表
 * 显示用户身份、角色、音量状态
 */
export const ParticipantList: React.FC<ParticipantListProps> = ({
  participants,
  localParticipant,
  isSpeaker,
}) => {
  // 获取用户显示名称（如果没有名称，使用 identity）
  const getDisplayName = (participant: ParticipantInfo) => {
    return participant.name || participant.identity || 'Unknown User'
  }

  // 获取角色标签
  const getRoleLabel = (participant: ParticipantInfo) => {
    const isLocal = participant.identity === localParticipant?.identity
    const canPublish = (participant as any).permission?.canPublish !== false

    if (isLocal) {
      return isSpeaker ? '🎤 你自己 (上麦)' : '🎧 你自己 (听众)'
    }
    return canPublish ? '🎤 发言者' : '🎧 听众'
  }

  // 获取音量指示
  const getVolumeIndicator = (participant: ParticipantInfo) => {
    if (participant.isSpeaking) {
      return '🔊'
    }
    return participant.isMicrophoneEnabled ? '🎙️' : '🔇'
  }

  // 获取音量条（基于 isSpeaking 和音量）
  const getVolumeBar = (participant: ParticipantInfo) => {
    let level = 0
    if (participant.isSpeaking) {
      level = Math.random() * 4 + 3 // 3-7 动态变化
    } else if (participant.isMicrophoneEnabled === false) {
      level = 0
    } else {
      level = 1
    }

    return (
      <div style={styles.volumeBar}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: '4px',
              height: '12px',
              backgroundColor: i < level ? '#4CAF50' : '#404040',
              margin: '0 1px',
              borderRadius: '2px',
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.listContainer}>
        {participants.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>👥</div>
            <div>暂无参与者</div>
            <div style={styles.emptyHint}>等待其他人加入...</div>
          </div>
        ) : (
          participants.map((participant) => (
            <div
              key={participant.identity}
              style={[
                styles.participantItem,
                participant.isSpeaking && styles.speakingItem,
              ]}
            >
              <div style={styles.avatar}>
                {getVolumeIndicator(participant)}
              </div>

              <div style={styles.info}>
                <div style={styles.name}>{getDisplayName(participant)}</div>
                <div style={styles.role}>{getRoleLabel(participant)}</div>
              </div>

              <div style={styles.status}>
                {getVolumeBar(participant)}
                {participant.isSpeaking && (
                  <span style={styles.speakingBadge}>Speaking</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    overflow: 'auto',
    borderRadius: '8px',
    backgroundColor: '#252525',
  },
  listContainer: {
    padding: '8px',
  },
  participantItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 12px',
    borderRadius: '6px',
    marginBottom: '6px',
    backgroundColor: '#2d2d2d',
    transition: 'all 0.2s',
  },
  speakingItem: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    border: '1px solid rgba(76, 175, 80, 0.4)',
  },
  avatar: {
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '18px',
    marginRight: '12px',
  },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  name: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#fff',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  role: {
    fontSize: '12px',
    color: '#aaa',
  },
  status: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  volumeBar: {
    display: 'flex',
    alignItems: 'flex-end',
    gap: '1px',
    height: '14px',
  },
  speakingBadge: {
    fontSize: '10px',
    padding: '2px 4px',
    backgroundColor: '#4CAF50',
    borderRadius: '3px',
    fontWeight: 'bold',
    color: '#fff',
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#888',
  },
  emptyIcon: {
    fontSize: '32px',
    marginBottom: '8px',
    opacity: 0.5,
  },
  emptyHint: {
    fontSize: '12px',
    marginTop: '6px',
    color: '#666',
  },
}
