import React from 'react'
import { ParticipantInfo } from '@/types/livekit'

interface AudioRoomGridProps {
  participants: ParticipantInfo[]
}

/**
 * AudioRoomGrid - 音频房间网格布局
 * 显示当前活性的说话者网格，带音量波形动画
 */
export const AudioRoomGrid: React.FC<AudioRoomGridProps> = ({ participants }) => {
  // 过滤出活跃的说话者，如果没有说话者，显示最近活动的参与者
  const activeParticipants = participants.filter(p => p.isSpeaking)

  // 如果没有活跃说话者，显示前4个参与者
  const displayParticipants =
    activeParticipants.length > 0
      ? activeParticipants.slice(0, 8)
      : participants.slice(0, 6)

  const getDisplayName = (participant: ParticipantInfo) => {
    return participant.name || participant.identity || 'User'
  }

  // 动态音量波形组件
  const VolumeWave = ({ isSpeaking }: { isSpeaking?: boolean }) => {
    const bars = isSpeaking ? 5 : 3

    return (
      <div style={styles.waveContainer}>
        {Array.from({ length: bars }).map((_, i) => (
          <div
            key={i}
            style={{
              width: '6px',
              height: isSpeaking ? `${15 + Math.random() * 20}px` : '8px',
              backgroundColor: isSpeaking ? '#4CAF50' : '#555',
              borderRadius: '3px',
              animation: isSpeaking ? `wave 0.6s ease-in-out infinite ${i * 0.1}s` : 'none',
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.gridContainer}>
        {displayParticipants.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🎤</div>
            <div>暂无活跃用户</div>
            <div style={styles.emptyHint}>等待有人开口说话...</div>
          </div>
        ) : (
          displayParticipants.map((participant) => (
            <div
              key={participant.identity}
              style={[
                styles.speakerCard,
                participant.isSpeaking && styles.speakingCard,
              ]}
            >
              <div style={styles.avatar}>
                {getDisplayName(participant).charAt(0).toUpperCase()}
              </div>

              <div style={styles.nameContainer}>
                <div style={styles.name}>{getDisplayName(participant)}</div>
                <div style={styles.identity}>{participant.identity}</div>
              </div>

              {/* 音量波形动画 */}
              <div style={styles.waveRow}>
                <VolumeWave isSpeaking={participant.isSpeaking} />
              </div>

              {/* 状态指示器 */}
              {participant.isSpeaking && (
                <div style={styles.speakingIndicator}>
                  <span style={styles.dot} />
                  <span>SPEAKING</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* CSS 动画 */}
      <style>{`
        @keyframes wave {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.8); }
        }
      `}</style>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    overflow: 'auto',
    backgroundColor: '#1f1f1f',
    borderRadius: '8px',
    padding: '16px',
    minHeight: '200px',
  },
  gridContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '12px',
  },
  speakerCard: {
    backgroundColor: '#2a2a2a',
    borderRadius: '12px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s ease',
    border: '2px solid transparent',
    minHeight: '120px',
  },
  speakingCard: {
    backgroundColor: '#2d4a2e',
    border: '2px solid #4CAF50',
    transform: 'scale(1.02)',
    boxShadow: '0 4px 20px rgba(76, 175, 80, 0.3)',
  },
  avatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    backgroundColor: '#404040',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '20px',
    fontWeight: 'bold',
    color: '#fff',
  },
  nameContainer: {
    textAlign: 'center',
    width: '100%',
  },
  name: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#fff',
    marginBottom: '2px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  identity: {
    fontSize: '12px',
    color: '#aaa',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  waveRow: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'flex-end',
    height: '30px',
    marginTop: '4px',
  },
  waveContainer: {
    display: 'flex',
    gap: '3px',
    alignItems: 'flex-end',
    height: '32px',
  },
  speakingIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '10px',
    fontWeight: 'bold',
    color: '#4CAF50',
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    padding: '4px 8px',
    borderRadius: '12px',
    marginTop: '4px',
  },
  dot: {
    width: '6px',
    height: '6px',
    backgroundColor: '#4CAF50',
    borderRadius: '50%',
    animation: 'pulse 1.5s ease-in-out infinite',
  },
  emptyState: {
    padding: '60px 20px',
    textAlign: 'center',
    color: '#666',
    opacity: 0.7,
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: '12px',
  },
  emptyHint: {
    fontSize: '13px',
    marginTop: '8px',
  },
}

// 脉冲动画
const pulseStyle = `
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.4; transform: scale(1.2); }
  }
`
// 将脉冲动画注入
if (typeof document !== 'undefined') {
  const existingStyle = document.getElementById('pulse-keyframes')
  if (!existingStyle) {
    const style = document.createElement('style')
    style.id = 'pulse-keyframes'
    style.textContent = pulseStyle
    document.head.appendChild(style)
  }
}
