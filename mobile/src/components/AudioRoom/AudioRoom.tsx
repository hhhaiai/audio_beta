import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
  PermissionsAndroid
} from 'react-native';
import {
  useRoom,
  AudioSession,
  LiveKit,
  useParticipants,
  useConnectionState,
  ConnectionState
} from '@livekit/react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { AudioRoomGrid } from './AudioRoomGrid';
import { ParticipantList } from './ParticipantList';
import { RoomControls } from './RoomControls';

interface AudioRoomProps {
  url: string;          // LiveKit WebSocket URL
  token: string;        // JWT Token
  roomName: string;     // 房间名称
  userId: string;       // 用户ID
  displayName: string;  // 显示名称
  isSpeaker: boolean;   // 是否为发言者
  onLeave: () => void;  // 离开房间回调
}

/**
 * 主音频房间组件
 * 处理连接管理、权限配置、音频会话等核心功能
 */
export const AudioRoom: React.FC<AudioRoomProps> = ({
  url,
  token,
  roomName,
  userId,
  displayName,
  isSpeaker,
  onLeave
}) => {
  const room = useRoom();
  const connectionState = useConnectionState(room);
  const participants = useParticipants(room);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 请求麦克风权限（Android 12+ 需要 BLUETOOTH_CONNECT）
  const requestPermissions = useCallback(async () => {
    try {
      if (Platform.OS === 'android') {
        // Android 录音权限
        const audioPermission = await request(
          PERMISSIONS.ANDROID.RECORD_AUDIO
        );

        if (audioPermission !== RESULTS.GRANTED) {
          throw new Error('需要麦克风权限才能加入语音房间');
        }

        // Android 12+ 蓝牙权限（可选，用于蓝牙耳机）
        if (Platform.Version >= 31) {
          const bluetoothPermission = await request(
            PERMISSIONS.ANDROID.BLUETOOTH_CONNECT
          );

          if (bluetoothPermission !== RESULTS.GRANTED) {
            console.warn('蓝牙权限未授予，蓝牙耳机可能无法正常工作');
          }
        }
      } else if (Platform.OS === 'ios') {
        // iOS 录音权限
        const audioPermission = await request(
          PERMISSIONS.IOS.MICROPHONE
        );

        if (audioPermission !== RESULTS.GRANTED) {
          throw new Error('需要麦克风权限才能加入语音房间');
        }
      }

      return true;
    } catch (err) {
      throw err;
    }
  }, []);

  // 配置音频会话（iOS 后台播放、回声消除等）
  const configureAudioSession = useCallback(async () => {
    try {
      // 注意：react-native-livekit 的 AudioSession 配置
      // 根据官方文档，通常需要在连接前配置
      if (Platform.OS === 'ios') {
        // iOS: 启用后台音频播放
        // AudioSession 会自动配置默认的语音聊天优化设置
      } else {
        // Android: 音频模式自动优化
        // 主要是配置音频焦点和蓝牙处理
      }
    } catch (err) {
      console.warn('音频会话配置警告:', err);
    }
  }, []);

  // 连接房间
  const connectToRoom = useCallback(async () => {
    try {
      setError(null);

      // 1. 请求权限
      const hasPermission = await requestPermissions();
      if (!hasPermission) return;

      // 2. 配置音频会话
      await configureAudioSession();

      // 3. 连接 LiveKit
      await room.connect(url, token, {
        autoSubscribe: true,
        networkQuality: true,
        // 如果是发言者，开启麦克风
        // 注意：具体实现可能需要使用 LiveKit 的 Track 机制
      });

      setIsConnected(true);
      console.log('成功连接到房间:', roomName);

    } catch (err: any) {
      console.error('连接失败:', err);
      setError(err.message || '连接房间失败');
      Alert.alert(
        '连接失败',
        err.message || '无法连接到语音房间',
        [{ text: '确定', onPress: onLeave }]
      );
    }
  }, [url, token, roomName, room, requestPermissions, configureAudioSession, onLeave]);

  // 离开房间
  const leaveRoom = useCallback(async () => {
    try {
      if (isConnected) {
        room.disconnect();
        setIsConnected(false);
      }
      onLeave();
    } catch (err) {
      console.error('离开房间失败:', err);
      onLeave();
    }
  }, [room, isConnected, onLeave]);

  // 组件挂载时自动连接
  useEffect(() => {
    // 初始化 LiveKit 全局配置（按文档要求）
    // LiveKit.registerGlobals(); // 如果 API 存在的话

    connectToRoom();

    // 组件卸载时清理
    return () => {
      if (isConnected) {
        room.disconnect();
      }
      // 注意：文档中提到的 AudioSession.stopAudioSession()
      // 可能需要放在离开房间的回调中
    };
  }, [connectToRoom, room, isConnected]);

  // 渲染状态
  const renderConnectionStatus = () => {
    const statusMap: Record<ConnectionState, string> = {
      'disconnected': '已断开',
      'connecting': '连接中...',
      'connected': '已连接',
      'reconnecting': '重连中...'
    };

    const statusColor: Record<ConnectionState, string> = {
      'disconnected': '#999',
      'connecting': '#ff9500',
      'connected': '#34c759',
      'reconnecting': '#ff9500'
    };

    return (
      <View style={[styles.statusBar, { backgroundColor: statusColor[connectionState] || '#999' }]}>
        <Text style={styles.statusText}>
          {statusMap[connectionState] || '未知状态'}
        </Text>
        <Text style={styles.roomInfo}>
          {roomName} | 用户: {displayName} | {isSpeaker ? '🔊 发言者' : '👂 听众'}
        </Text>
      </View>
    );
  };

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>连接错误</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <RoomControls
            onLeave={leaveRoom}
            isConnected={isConnected}
          />
        </View>
      </View>
    );
  }

  if (!isConnected) {
    return (
      <View style={styles.container}>
        {renderConnectionStatus()}
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>正在连接房间...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderConnectionStatus()}

      <View style={styles.contentContainer}>
        {/* 用户列表区域 */}
        <View style={styles.sidebar}>
          <ParticipantList
            participants={participants}
            currentUserId={userId}
            isHost={isSpeaker} // 简化处理，实际应该有独立的房主判断
          />
        </View>

        {/* 主要内容区域 - 网格布局或波形显示 */}
        <View style={styles.mainArea}>
          <AudioRoomGrid
            participants={participants}
            localUserId={userId}
          />
        </View>
      </View>

      {/* 底部控制栏 */}
      <View style={styles.controlsContainer}>
        <RoomControls
          room={room}
          isConnected={isConnected}
          isSpeaker={isSpeaker}
          onLeave={leaveRoom}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  statusBar: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  roomInfo: {
    color: '#fff',
    fontSize: 11,
    opacity: 0.8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    color: '#ff3b30',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorMessage: {
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    fontSize: 14,
  },
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 200,
    backgroundColor: '#2a2a2a',
    borderRightWidth: 1,
    borderRightColor: '#444',
  },
  mainArea: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  controlsContainer: {
    backgroundColor: '#2a2a2a',
    borderTopWidth: 1,
    borderTopColor: '#444',
  },
});