import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
  SafeAreaView
} from 'react-native';
import { AudioRoom } from '../components/AudioRoom/AudioRoom';
import { joinRoom, applySpeak, downgradeAudience, generateUserId } from '../services/roomService';

/**
 * 语音房间入口屏幕
 * 处理用户输入、连接逻辑、错误处理
 */
export const VoiceRoomScreen: React.FC = () => {
  // 连接状态
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);

  // 用户信息
  const [userId, setUserId] = useState('');
  const [displayName, setDisplayName] = useState('用户');
  const [roomName, setRoomName] = useState('');

  // 角色选择
  const [wantSpeaker, setWantSpeaker] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);

  // 房间连接信息
  const [roomInfo, setRoomInfo] = useState<{
    url: string;
    token: string;
  } | null>(null);

  // 生成随机用户ID
  useEffect(() => {
    const id = generateUserId();
    setUserId(id);
    setDisplayName(`用户_${id.substr(-4)}`);
  }, []);

  // 处理连接房间
  const handleConnect = async () => {
    if (!roomName.trim()) {
      Alert.alert('提示', '请输入房间名称');
      return;
    }

    if (!displayName.trim()) {
      Alert.alert('提示', '请输入显示名称');
      return;
    }

    setIsLoading(true);
    setConnecting(true);

    try {
      const response = await joinRoom({
        userId,
        roomId: roomName.trim(),
        isSpeaker: wantSpeaker,
        displayName: displayName.trim(),
      });

      if (response && response.token && response.wsUrl) {
        setRoomInfo({
          url: response.wsUrl,
          token: response.token,
        });
        setIsSpeaker(wantSpeaker);
        setIsConnected(true);
      } else {
        throw new Error('无效的服务器响应');
      }
    } catch (error) {
      Alert.alert('连接失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setIsLoading(false);
      setConnecting(false);
    }
  };

  // 处理离开房间
  const handleLeave = () => {
    setIsConnected(false);
    setRoomInfo(null);
    setConnecting(false);
  };

  // 处理申请上麦
  const handleApplySpeak = async () => {
    if (!roomName || !userId) return;

    try {
      setIsLoading(true);
      const response = await applySpeak({
        userId,
        roomId: roomName,
      });

      if (response && response.token) {
        // 更新 Token（需要重新连接或热更新）
        setRoomInfo(prev => prev ? { ...prev, token: response.token } : null);
        setIsSpeaker(true);
        Alert.alert('成功', '已获得上麦权限，需要重新连接');

        // 可选：自动重连
        handleLeave(); // 先断开
        setTimeout(() => handleConnect(), 500); // 延迟重连
      }
    } catch (error) {
      Alert.alert('申请失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  // 处理下麦
  const handleDowngradeAudience = async () => {
    if (!roomName || !userId) return;

    try {
      setIsLoading(true);
      const response = await downgradeAudience({
        userId,
        roomId: roomName,
      });

      if (response && response.token) {
        setRoomInfo(prev => prev ? { ...prev, token: response.token } : null);
        setIsSpeaker(false);

        // 关闭麦克风
        // 这里需要与 AudioRoom 组件通信来实际关闭麦克风
        Alert.alert('成功', '已下麦，切换为听众模式');
      }
    } catch (error) {
      Alert.alert('操作失败', error instanceof Error ? error.message : '未知错误');
    } finally {
      setIsLoading(false);
    }
  };

  // 渲染加入房间表单
  const renderJoinForm = () => {
    return (
      <ScrollView contentContainerStyle={styles.formContainer}>
        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>房间信息</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>房间名称</Text>
            <TextInput
              style={styles.input}
              value={roomName}
              onChangeText={setRoomName}
              placeholder="输入房间ID（如：meeting-123）"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>显示名称</Text>
            <TextInput
              style={styles.input}
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="你的昵称"
              placeholderTextColor="#666"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>用户ID（自动生成）</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={userId}
              editable={false}
            />
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionTitle}>角色选择</Text>

          <View style={styles.roleContainer}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                !wantSpeaker && styles.roleButtonSelected
              ]}
              onPress={() => setWantSpeaker(false)}
            >
              <Text style={styles.roleText}>👥 听众</Text>
              <Text style={styles.roleDesc}>只能收听，不能说话</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleButton,
                wantSpeaker && styles.roleButtonSelected
              ]}
              onPress={() => setWantSpeaker(true)}
            >
              <Text style={styles.roleText}>🎤 发言者</Text>
              <Text style={styles.roleDesc}>可以发言和互动</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.connectButton, isLoading && styles.disabledButton]}
          onPress={handleConnect}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.connectButtonText}>加入房间</Text>
          )}
        </TouchableOpacity>

        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>使用说明：</Text>
          <Text style={styles.tipsText}>• 需要启动本地 LiveKit Server</Text>
          <Text style={styles.tipsText}>• 需要配置后端 Java 服务</Text>
          <Text style={styles.tipsText}>• 首次使用需要授予麦克风权限</Text>
        </View>

        {connecting && (
          <View style={styles.connectingOverlay}>
            <ActivityIndicator size="large" color="#fff" />
            <Text style={styles.connectingText}>正在连接房间...</Text>
          </View>
        )}
      </ScrollView>
    );
  };

  // 渲染房间内的 UI
  const renderRoomView = () => {
    if (!roomInfo) return null;

    return (
      <AudioRoom
        url={roomInfo.url}
        token={roomInfo.token}
        roomName={roomName}
        userId={userId}
        displayName={displayName}
        isSpeaker={isSpeaker}
        onLeave={handleLeave}
        // 覆盖默认行为，使用自定义的 API
        // 注意：AudioRoom 组件需要支持这些 props
      />
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {isConnected ? renderRoomView() : renderJoinForm()}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  formContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  formSection: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    color: '#ccc',
    fontSize: 13,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#1a1a1a',
    color: '#fff',
    padding: 12,
    borderRadius: 8,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#444',
  },
  disabledInput: {
    opacity: 0.6,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  roleButton: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderColor: '#444',
    borderWidth: 2,
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
  },
  roleButtonSelected: {
    backgroundColor: '#007aff',
    borderColor: '#007aff',
  },
  roleText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  roleDesc: {
    color: '#999',
    fontSize: 12,
  },
  connectButton: {
    backgroundColor: '#34c759',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  disabledButton: {
    opacity: 0.6,
  },
  connectButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  tipsContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
  },
  tipsTitle: {
    color: '#ff9500',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  tipsText: {
    color: '#888',
    fontSize: 12,
    lineHeight: 18,
  },
  connectingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  connectingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },
});