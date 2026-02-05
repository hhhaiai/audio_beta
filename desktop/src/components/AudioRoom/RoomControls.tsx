import React from 'react'

interface RoomControlsProps {
  isSpeaker: boolean
  isConnected: boolean
  isMicrophoneEnabled: boolean
  onToggleMicrophone: () => void
  onApplySpeak: () => void
  onDowngrade: () => void
  onLeave: () => void
}

/**
 * RoomControls - 房间控制栏组件
 * 包含麦克风开关、角色切换、离开房间等功能
 */
export const RoomControls: React.FC<RoomControlsProps> = ({
  isSpeaker,
  isConnected,
  isMicrophoneEnabled,
  onToggleMicrophone,
  onApplySpeak,
  onDowngrade,
  onLeave,
}) => {
  // 控制按钮配置
  const controls = [
    {
      id: 'mic-toggle',
      label: isMicrophoneEnabled ? '静音' : '开麦',
      icon: isMicrophoneEnabled ? '🎙️' : '🔇',
      onClick: onToggleMicrophone,
      disabled: !isConnected,
      visible: isSpeaker, // 只有上麦者显示麦克风开关
      style: isMicrophoneEnabled ? styles.primaryButton : styles.warningButton,
    },
    {
      id: 'apply-speak',
      label: '申请上麦',
      icon: '🎤',
      onClick: onApplySpeak,
      disabled: !isConnected || isSpeaker,
      visible: !isSpeaker,
      style: styles.primaryButton,
    },
    {
      id: 'downgrade',
      label: '主动下麦',
      icon: '⬇️',
      onClick: onDowngrade,
      disabled: !isConnected,
      visible: isSpeaker,
      style: styles.dangerButton,
    },
  ]

  // 当前状态显示
  const getStatusText = () => {
    if (!isConnected) return '未连接'
    const role = isSpeaker ? '上麦用户' : '听众'
    const mic = isSpeaker ? (isMicrophoneEnabled ? '麦克风开启' : '麦克风静音') : '仅收听'
    return `${role} · ${mic}`
  }

  return (
    <div style={styles.container}>
      <div style={styles.statusRow}>
        <div style={styles.statusText}>
          <span style={styles.statusIcon}>📡</span>
          {getStatusText()}
        </div>
      </div>

      <div style={styles.controlsRow}>
        {/* 渲染控制按钮 */}
        {controls
          .filter(c => c.visible)
          .map((control) => (
            <button
              key={control.id}
              onClick={control.onClick}
              disabled={control.disabled}
              style={{
                ...styles.button,
                ...control.style,
                ...(control.disabled ? styles.disabledButton : {})
              }}
            >
              <span style={styles.buttonIcon}>{control.icon}</span>
              <span style={styles.buttonText}>{control.label}</span>
            </button>
          ))
        }

        {/* 离开按钮（总是显示） */}
        <button
          onClick={onLeave}
          style={{
            ...styles.button,
            ...styles.leaveButton,
          }}
        >
          <span style={styles.buttonIcon}>🚪</span>
          <span style={styles.buttonText}>离开</span>
        </button>
      </div>

      {/* 操作提示 */}
      <div style={styles.hintText}>
        {isSpeaker ? '💡 提示：你可以随时下麦或静音' : '💡 提示：申请上麦后即可发言'}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  statusRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    backgroundColor: '#333',
    borderRadius: '6px',
    fontSize: '13px',
  },
  statusText: {
    color: '#ccc',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusIcon: {
    fontSize: '16px',
  },
  controlsRow: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  button: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingHorizontal: '16px',
    padding: '12px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    transition: 'all 0.2s',
    flex: 1,
    minWidth: '120px',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#2196F3',
    color: '#fff',
  },
  warningButton: {
    backgroundColor: '#FF9800',
    color: '#fff',
  },
  dangerButton: {
    backgroundColor: '#f44336',
    color: '#fff',
  },
  leaveButton: {
    backgroundColor: '#606060',
    color: '#fff',
    marginLeft: 'auto',
  },
  disabledButton: {
    opacity: 0.5,
    cursor: 'not-allowed',
    transform: 'none',
  },
  buttonIcon: {
    fontSize: '18px',
  },
  buttonText: {
    fontSize: '14px',
    fontWeight: '600',
  },
  hintText: {
    fontSize: '12px',
    color: '#999',
    textAlign: 'center',
    marginTop: '4px',
    fontStyle: 'italic',
  },
}
