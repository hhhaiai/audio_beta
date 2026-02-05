import React, { useState, useEffect } from 'react'
import { AudioRoom } from '@/components/AudioRoom/AudioRoom'
import { joinRoom } from '@/services/roomService'
import { TokenResponse } from '@/types/livekit'

/**
 * VoiceRoomScreen - 主页面组件
 * 处理用户输入、房间连接、状态管理
 */
export const VoiceRoomScreen: React.FC = () => {
  const [step, setStep] = useState<'input' | 'connecting' | 'room'>('input')
  const [roomData, setRoomData] = useState<TokenResponse | null>(null)
  const [formData, setFormData] = useState({
    userId: '',
    roomId: 'demo-room', // 默认房间
    displayName: '用户_' + Math.floor(Math.random() * 1000),
    isSpeaker: false,
  })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // 尝试从 URL 参数读取配置
    const params = new URLSearchParams(window.location.search)
    const userId = params.get('user')
    const roomId = params.get('room')

    if (userId && roomId) {
      setFormData(prev => ({
        ...prev,
        userId,
        roomId,
      }))
    }
  }, [])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleJoinRoom = async () => {
    try {
      setError(null)

      // 简单验证
      if (!formData.userId.trim()) {
        setError('请输入用户ID')
        return
      }
      if (!formData.roomId.trim()) {
        setError('请输入房间ID')
        return
      }

      setStep('connecting')

      // 临时：如果希望直接连接本地 Demo（绕过后端），取消注释下面这行
      // const mockData = getLocalDemoToken()

      // 生产环境：从后端获取 Token
      const response = await joinRoom(formData)

      setRoomData(response)
      setStep('room')

    } catch (err) {
      console.error('加入房间失败:', err)
      setError(`加入失败: ${err}`)
      setStep('input')
    }
  }

  const handleLeave = () => {
    setStep('input')
    setRoomData(null)
    setError('已离开房间')
    setTimeout(() => setError(null), 2000)
  }

  // 输入表单渲染
  if (step === 'input' || step === 'connecting') {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.header}>
            <h1>🎤 LiveKit 音频聊天室</h1>
            <p>加入语音房间开始对话</p>
          </div>

          <div style={styles.form}>
            <div style={styles.inputGroup}>
              <label style={styles.label}>用户ID</label>
              <input
                type="text"
                name="userId"
                value={formData.userId}
                onChange={handleInputChange}
                placeholder="例如: user_123"
                style={styles.input}
                disabled={step === 'connecting'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>房间ID</label>
              <input
                type="text"
                name="roomId"
                value={formData.roomId}
                onChange={handleInputChange}
                placeholder="例如: demo-room"
                style={styles.input}
                disabled={step === 'connecting'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>显示名称</label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                placeholder="你的昵称"
                style={styles.input}
                disabled={step === 'connecting'}
              />
            </div>

            <div style={styles.checkboxGroup}>
              <label style={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="isSpeaker"
                  checked={formData.isSpeaker}
                  onChange={handleInputChange}
                  disabled={step === 'connecting'}
                  style={styles.checkbox}
                />
                <span>上麦模式 (启用麦克风)</span>
              </label>
            </div>

            {error && (
              <div style={styles.error}>
                ⚠️ {error}
              </div>
            )}

            <button
              onClick={handleJoinRoom}
              disabled={step === 'connecting'}
              style={{
                ...styles.joinButton,
                ...(step === 'connecting' ? styles.disabledButton : {})
              }}
            >
              {step === 'connecting' ? '⏳ 连接中...' : '🚀 加入房间'}
            </button>

            <div style={styles.tips}>
              <p>💡 提示：</p>
              <ul style={styles.tipsList}>
                <li>测试需要：确保 LiveKit 服务器 (ws://localhost:7880) 已启动</li>
                <li>测试需要：确保 Java 后端 (http://localhost:8080) 已启动</li>
                <li>上麦用户需要浏览器授予麦克风权限</li>
                <li>听众模式只能收听，不能说话</li>
              </ul>
            </div>

            <div style={styles.quickActions}>
              <button
                style={styles.secondaryButton}
                onClick={() => {
                  setFormData(prev => ({
                    ...prev,
                    userId: 'test_user',
                    roomId: 'test_room',
                    displayName: '测试用户',
                    isSpeaker: true,
                  }))
                }}
              >
                填充测试数据
              </button>
            </div>
          </div>
        </div>

        <footer style={styles.footer}>
          <p>LiveKit Audio Chat • Desktop Client (Electron + React)</p>
        </footer>
      </div>
    )
  }

  // 房间渲染
  if (step === 'room' && roomData) {
    return (
      <AudioRoom
        url={roomData.wsUrl}
        token={roomData.token}
        roomName={roomData.roomId}
        userId={roomData.userId}
        displayName={formData.displayName}
        isSpeaker={roomData.isSpeaker}
        onLeave={handleLeave}
      />
    )
  }

  return null
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: '20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
  },
  card: {
    width: '100%',
    maxWidth: '500px',
    backgroundColor: '#2d2d2d',
    borderRadius: '16px',
    padding: '32px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
  },
  header: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '24px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#ccc',
  },
  input: {
    padding: '12px 16px',
    backgroundColor: '#3a3a3a',
    border: '2px solid transparent',
    borderRadius: '8px',
    color: '#fff',
    fontSize: '14px',
    transition: 'all 0.2s',
    outline: 'none',
  },
  inputFocus: {
    borderColor: '#2196F3',
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 0',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
  error: {
    backgroundColor: 'rgba(244, 67, 54, 0.2)',
    border: '1px solid #f44336',
    color: '#ff6b6b',
    padding: '12px',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
  },
  joinButton: {
    padding: '14px 24px',
    backgroundColor: '#4CAF50',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginTop: '8px',
  },
  disabledButton: {
    opacity: 0.6,
    cursor: 'not-allowed',
  },
  tips: {
    backgroundColor: '#333',
    padding: '16px',
    borderRadius: '8px',
    fontSize: '12px',
    lineHeight: '1.6',
  },
  tipsList: {
    margin: '8px 0',
    paddingLeft: '20px',
    color: '#aaa',
  },
  quickActions: {
    display: 'flex',
    gap: '8px',
    marginTop: '8px',
  },
  secondaryButton: {
    flex: 1,
    padding: '10px',
    backgroundColor: '#404040',
    color: '#ccc',
    border: '1px solid #505050',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  footer: {
    marginTop: '24px',
    textAlign: 'center',
    color: '#666',
    fontSize: '12px',
  },
}
