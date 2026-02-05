import React, { useEffect, useState, useRef } from 'react'
import { Room, RoomEvent, Participant, RemoteParticipant, LocalParticipant, Track, RoomConnectOptions } from 'livekit-client'
import { AudioRoomProps, ParticipantInfo } from '@/types/livekit'
import { ParticipantList } from './ParticipantList'
import { RoomControls } from './RoomControls'
import { AudioRoomGrid } from './AudioRoomGrid'

/**
 * AudioRoom - LiveKit 房间连接主组件
 * 处理房间连接、事件监听、参与者管理
 */
export const AudioRoom: React.FC<AudioRoomProps> = ({
  url,
  token,
  roomName,
  userId,
  displayName,
  isSpeaker,
  onLeave,
}) => {
  const [room, setRoom] = useState<Room | null>(null)
  const [participants, setParticipants] = useState<ParticipantInfo[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const roomRef = useRef<Room | null>(null)

  // 初始化房间连接
  useEffect(() => {
    if (!token || !url) return

    const connectRoom = async () => {
      try {
        console.log('连接到房间:', { url, roomName, userId, displayName, isSpeaker })

        // 创建 Room 实例
        const newRoom = new Room({
          adaptiveStream: true,
          dynacast: true,
        })

        roomRef.current = newRoom
        setRoom(newRoom)

        // 监听房间事件
        newRoom.on(RoomEvent.ParticipantConnected, (participant: RemoteParticipant) => {
          console.log('参与者已连接:', participant.identity)
          updateParticipants()
        })

        newRoom.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
          console.log('参与者已断开:', participant.identity)
          updateParticipants()
        })

        newRoom.on(RoomEvent.TrackSubscribed, (track, publication, participant) => {
          console.log('轨道已订阅:', track.kind, 'from', participant.identity)
          updateParticipants()
        })

        newRoom.on(RoomEvent.TrackUnsubscribed, (track, publication, participant) => {
          console.log('轨道取消订阅:', track.kind, 'from', participant.identity)
          updateParticipants()
        })

        newRoom.on(RoomEvent.SpeakingChanged, (isSpeaking: boolean) => {
          setIsSpeaking(isSpeaking)
        })

        newRoom.on(RoomEvent.ConnectionStateChanged, (state) => {
          console.log('连接状态改变:', state)
          if (state === 'connected') {
            setIsConnected(true)
            updateParticipants()
          } else if (state === 'disconnected') {
            setIsConnected(false)
          }
        })

        newRoom.on(RoomEvent.LocalTrackPublished, () => {
          console.log('本地轨道已发布')
          updateParticipants()
        })

        // 连接到房间
        const connectOptions: RoomConnectOptions = {
          autoSubscribe: true,
        }

        await newRoom.connect(url, token, connectOptions)

        // 如果是发言者，发布音频轨道
        if (isSpeaker) {
          try {
            await newRoom.localParticipant.setMicrophoneEnabled(true)
            console.log('麦克风已启用')
          } catch (err) {
            console.error('启用麦克风失败:', err)
            addError('无法访问麦克风，请检查权限')
          }
        }

        updateParticipants()

      } catch (error) {
        console.error('连接房间失败:', error)
        addError(`连接失败: ${error}`)
      }
    }

    connectRoom()

    // 清理函数
    return () => {
      if (roomRef.current) {
        roomRef.current.disconnect()
        roomRef.current = null
      }
    }
  }, [url, token, roomName, userId, displayName, isSpeaker])

  // 更新参与者列表
  const updateParticipants = () => {
    if (!roomRef.current) return

    const allParticipants: ParticipantInfo[] = []

    // 添加本地参与者
    if (roomRef.current.localParticipant) {
      const localInfo = roomRef.current.localParticipant as ParticipantInfo
      localInfo.isSpeaking = roomRef.current.localParticipant.isSpeaking
      allParticipants.push(localInfo)
    }

    // 添加远程参与者
    roomRef.current.participants.forEach((participant: RemoteParticipant) => {
      const info = participant as ParticipantInfo
      info.isSpeaking = participant.isSpeaking
      allParticipants.push(info)
    })

    setParticipants(allParticipants)
  }

  const addError = (message: string) => {
    setErrors(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`])
  }

  // 离开房间
  const handleLeave = () => {
    if (roomRef.current) {
      roomRef.current.disconnect()
      roomRef.current = null
    }
    onLeave()
  }

  // 静音/取消静音
  const toggleMicrophone = async () => {
    if (!roomRef.current) return

    try {
      const enabled = roomRef.current.localParticipant.isMicrophoneEnabled()
      await roomRef.current.localParticipant.setMicrophoneEnabled(!enabled)
      updateParticipants()
    } catch (error) {
      console.error('切换麦克风失败:', error)
      addError('切换麦克风失败')
    }
  }

  // 申请上麦
  const handleApplySpeak = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/room/apply-speak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, roomId: roomName }),
      })

      if (response.ok) {
        const { token: newToken } = await response.json()
        // 重新连接房间（实际上是重新获取 token 并更新权限）
        if (roomRef.current) {
          roomRef.current.disconnect()
          // 这里应该由父组件处理，实际场景中可能需要刷新页面或重新初始化
          addError('上麦成功，请重新加入房间')
        }
      }
    } catch (error) {
      console.error('申请上麦失败:', error)
      addError('申请上麦失败')
    }
  }

  // 降级为听众
  const handleDowngrade = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/room/downgrade-audience', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, roomId: roomName }),
      })

      if (response.ok) {
        // 先禁用麦克风
        if (roomRef.current) {
          await roomRef.current.localParticipant.setMicrophoneEnabled(false)
          updateParticipants()
        }
        addError('已降级为听众')
      }
    } catch (error) {
      console.error('降级失败:', error)
      addError('降级失败')
    }
  }

  const localParticipant = roomRef.current?.localParticipant || null
  const speakerParticipants = participants.filter(p =>
    p.identity !== localParticipant?.identity || p.isSpeaking
  )

  return (
    <div style={styles.container}>
      {/* 顶部信息栏 */}
      <div style={styles.header}>
        <div style={styles.info}>
          <span style={styles.roomName}>房间: {roomName}</span>
          <span style={styles.status}>{isConnected ? '🟢 已连接' : '🔴 未连接'}</span>
          <span style={styles.speaking}>
            {isSpeaking ? '🎤 正在说话' : '🔇 静音'}
          </span>
        </div>
        <button onClick={handleLeave} style={styles.leaveButton}>离开房间</button>
      </div>

      {/* 主要内容区域 */}
      <div style={styles.mainContent}>
        {/* 音频网格 - 显示当前说话的用户 */}
        <div style={styles.gridSection}>
          <h3 style={styles.sectionTitle}>当前活跃</h3>
          <AudioRoomGrid participants={speakerParticipants} />
        </div>

        {/* 参与者列表 */}
        <div style={styles.listSection}>
          <h3 style={styles.sectionTitle}>房间成员 ({participants.length})</h3>
          <ParticipantList
            participants={participants}
            localParticipant={localParticipant}
            isSpeaker={isSpeaker}
          />
        </div>
      </div>

      {/* 底部控制栏 */}
      <div style={styles.controlsContainer}>
        <RoomControls
          isSpeaker={isSpeaker}
          isConnected={isConnected}
          isMicrophoneEnabled={localParticipant?.isMicrophoneEnabled() || false}
          onToggleMicrophone={toggleMicrophone}
          onApplySpeak={handleApplySpeak}
          onDowngrade={handleDowngrade}
          onLeave={handleLeave}
        />
      </div>

      {/* 错误信息显示 */}
      {errors.length > 0 && (
        <div style={styles.errors}>
          {errors.slice(-3).map((err, i) => (
            <div key={i} style={styles.errorItem}>⚠️ {err}</div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: '#1a1a1a',
    color: '#fff',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 20px',
    backgroundColor: '#2d2d2d',
    borderBottom: '1px solid #404040',
  },
  info: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center',
  },
  roomName: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#fff',
  },
  status: {
    fontSize: '14px',
    padding: '4px 8px',
    borderRadius: '4px',
    backgroundColor: '#3a3a3a',
  },
  speaking: {
    fontSize: '14px',
    padding: '4px 8px',
    borderRadius: '4px',
    backgroundColor: '#0066cc',
  },
  leaveButton: {
    padding: '8px 16px',
    backgroundColor: '#e74c3c',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    gap: '20px',
    padding: '20px',
    overflow: 'hidden',
  },
  gridSection: {
    flex: 2,
    display: 'flex',
    flexDirection: 'column',
  },
  listSection: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '350px',
  },
  sectionTitle: {
    margin: '0 0 12px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#fff',
  },
  controlsContainer: {
    padding: '16px 20px',
    backgroundColor: '#2d2d2d',
    borderTop: '1px solid #404040',
  },
  errors: {
    position: 'fixed',
    top: '60px',
    right: '20px',
    backgroundColor: 'rgba(231, 76, 60, 0.95)',
    padding: '10px 16px',
    borderRadius: '8px',
    maxWidth: '350px',
    zIndex: 1000,
  },
  errorItem: {
    color: '#fff',
    fontSize: '13px',
    marginBottom: '4px',
  },
}
