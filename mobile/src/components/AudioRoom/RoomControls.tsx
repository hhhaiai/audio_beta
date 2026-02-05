import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert
} from 'react-native';
import { Room, Track } from 'livekit-client';

interface RoomControlsProps {
  room?: Room;
  isConnected: boolean;
  isSpeaker: boolean;
  onLeave: () => void;
  // 可选的回调，用于处理上麦/下麦操作
  onApplySpeak?: () => Promise<void>;
  onDowngradeAudience?: () => Promise<void>;
}

/**
 * 房间控制栏组件
 * 包含麦克风控制、离开房间、上下麦等操作
 */
export const RoomControls: React.FC<RoomControlsProps> = ({
  room,
  isConnected,
  isSpeaker,
  onLeave,
  onApplySpeak,
  onDowngradeAudience
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 切换麦克风状态
  const toggleMicrophone = async () => {
    if (!room || !isConnected) return;

    try {
      const currentParticipant = room.localParticipant;

      if (isMuted) {
        // 打开麦克风（需要有发布权限）
        if (!currentParticipant.permissions?.canPublish) {
          Alert.alert('权限不足', '您没有上麦权限，无法开启麦克风');
          return;
        }

        // 发布音频轨道
        await currentParticipant.setMicrophoneEnabled(true);
        setIsMuted(false);
      } else {
        // 关闭麦克风
        await currentParticipant.setMicrophoneEnabled(false);
        setIsMuted(true);
      }
    } catch (err) {
      console.error('切换麦克风失败:', err);
      Alert.alert('操作失败', '无法切换麦克风状态');
    }
  };

  // 申请上麦（听众 → 发言者）
  const handleApplySpeak = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      if (onApplySpeak) {
        await onApplySpeak();
      } else {
        // 默认实现：调用后端接口获取新Token
        // 这里需要集成你的后端API
        Alert.alert('请求已发送', '正在请求上麦权限，请等待房主同意');
      }
    } catch (err) {
      console.error('申请上麦失败:', err);
      Alert.alert('申请失败', '无法申请上麦权限');
    } finally {
      setIsLoading(false);
    }
  };

  // 下麦（发言者 → 听众）
  const handleDowngradeAudience = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      // 先关闭麦克风
      if (room) {
        await room.localParticipant.setMicrophoneEnabled(false);
        setIsMuted(true);
      }

      if (onDowngradeAudience) {
        await onDowngradeAudience();
      } else {
        // 默认实现
        Alert.alert('已下麦', '您已切换为听众模式');
      }
    } catch (err) {
      console.error('下麦失败:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // 渲染麦克风控制按钮
  const renderMicButton = () => {
    if (!isSpeaker) {
      // 听众显示申请上麦按钮
      return (
        <TouchableOpacity
          style={[styles.controlButton, styles.applyButton]}
          onPress={handleApplySpeak}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? '请求中...' : '🎤 申请上麦'}
          </Text>
        </TouchableOpacity>
      );
    }

    // 发言者显示麦克风开关
    return (
      <TouchableOpacity
        style={[
          styles.controlButton,
          !isMuted ? styles.micOn : styles.micOff
        ]}
        onPress={toggleMicrophone}
        disabled={!isConnected}
      >
        <Text style={styles.buttonText}>
          {isMuted ? '🔇 开启麦克风' : '🎤 关闭麦克风'}
        </Text>
      </TouchableOpacity>
    );
  };

  // 渲染下麦按钮（只有发言者显示）
  const renderDowngradeButton = () => {
    if (!isSpeaker) return null;

    return (
      <TouchableOpacity
        style={[styles.controlButton, styles.downgradeButton]}
        onPress={handleDowngradeAudience}
        disabled={isLoading}
      >
        <Text style={styles.buttonText}>👂 下麦</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.controlsRow}>
        {/* 左侧：麦克风/上麦控制 */}
        <View style={styles.leftControls}>
          {renderMicButton()}
        </View>

        {/* 中间：离开按钮 */}
        <TouchableOpacity
          style={[styles.controlButton, styles.leaveButton]}
          onPress={onLeave}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>🚪 离开</Text>
        </TouchableOpacity>

        {/* 右侧：下麦按钮 */}
        <View style={styles.rightControls}>
          {renderDowngradeButton()}
        </View>
      </View>

      {/* 状态提示 */}
      <View style={styles.statusRow}>
        <Text style={styles.statusText}>
          {isConnected ? '已连接到房间' : '未连接'}
          {isSpeaker ? ' · 发言者模式' : ' · 听众模式'}
          {isMuted && isSpeaker ? ' · 麦克风已静音' : ''}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#2a2a2a',
    borderTopWidth: 1,
    borderTopColor: '#444',
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    gap: 8,
  },
  leftControls: {
    flex: 1,
  },
  rightControls: {
    flex: 1,
    alignItems: 'flex-end',
  },
  controlButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 80,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
  },
  micOn: {
    backgroundColor: '#34c759',
  },
  micOff: {
    backgroundColor: '#ff3b30',
  },
  applyButton: {
    backgroundColor: '#007aff',
  },
  downgradeButton: {
    backgroundColor: '#555',
  },
  leaveButton: {
    backgroundColor: '#ff9500',
    minWidth: 100,
  },
  buttonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  statusRow: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#3a3a3a',
    alignItems: 'center',
  },
  statusText: {
    color: '#999',
    fontSize: 11,
  },
});