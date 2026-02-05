import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList
} from 'react-native';
import { Participant, Track } from 'livekit-client';
import { AudioTrack } from '@livekit/react-native';

interface AudioRoomGridProps {
  participants: Participant[];
  localUserId: string;
}

/**
 * 音频房间网格布局组件
 * 展示所有麦上用户的可视化波形
 */
export const AudioRoomGrid: React.FC<AudioRoomGridProps> = ({
  participants,
  localUserId
}) => {
  // 只显示麦上用户（有发布权限的用户）
  const speakers = participants.filter(p => p.permissions?.canPublish);

  const renderSpeakerCard = ({ item: participant }: { item: Participant }) => {
    const isLocal = participant.isLocal;
    const isSpeaking = participant.isSpeaking;

    return (
      <View style={[
        styles.speakerCard,
        isSpeaking && styles.speakingCard,
        isLocal && styles.localCard
      ]}>
        {/* 用户头像和名称 */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, isSpeaking && styles.speakingAvatar]}>
            <Text style={styles.avatarText}>
              {participant.name?.charAt(0) || participant.identity.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.nameText} numberOfLines={1}>
            {participant.name || participant.identity}
            {isLocal && ' (你)'}
          </Text>
        </View>

        {/* 音频波形可视化 */}
        <View style={styles.waveformSection}>
          {renderWaveform(participant.audioLevel || 0)}
        </View>

        {/* 麦克风状态 */}
        <View style={styles.statusSection}>
          <Text style={[
            styles.statusText,
            participant.isMicrophoneEnabled ? styles.active : styles.muted
          ]}>
            {participant.isMicrophoneEnabled ? '🎤 麦克风已开启' : '🔇 麦克风已静音'}
          </Text>
        </View>

        {/* 渲染音频轨道（如果需要播放音频） */}
        {/* 注意：听众通常只能看到波形，但听不到自己的发言 */}
        {isLocal && participant.trackPublications.size > 0 && (
          <View style={styles.audioTracks}>
            {Array.from(participant.trackPublications.values()).map(trackPublication => {
              if (trackPublication.kind === 'audio' && trackPublication.track) {
                return (
                  <AudioTrack
                    key={trackPublication.trackSid}
                    track={trackPublication.track}
                    volume={1.0}
                  />
                );
              }
              return null;
            })}
          </View>
        )}
      </View>
    );
  };

  // 渲染音频波形
  const renderWaveform = (audioLevel: number) => {
    const bars = Array.from({ length: 12 }, (_, i) => i);
    return (
      <View style={styles.waveformContainer}>
        {bars.map((bar, index) => {
          // 计算每个条的高度，根据音频级别和索引
          const baseHeight = 4;
          const levelFactor = audioLevel > 0 ? (audioLevel * 20) : 2;
          const variation = Math.sin((index / bars.length) * Math.PI * 2) * 2; // 正弦波动
          const height = baseHeight + Math.abs(variation) + levelFactor * (1 - Math.abs(bar - 6) / 6);

          return (
            <View
              key={bar}
              style={[
                styles.waveBar,
                {
                  height: Math.max(4, Math.min(24, height)),
                  backgroundColor: audioLevel > 0 ? '#34c759' : '#555'
                }
              ]}
            />
          );
        })}
      </View>
    );
  };

  // 空状态渲染
  if (speakers.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIcon}>
          <Text style={styles.emptyIconText}>🎤</Text>
        </View>
        <Text style={styles.emptyTitle}>暂无麦上用户</Text>
        <Text style={styles.emptySubtitle}>等待管理员邀请上麦...</Text>
      </View>
    );
  }

  // 网格布局
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>麦上用户 ({speakers.length})</Text>
      </View>

      <FlatList
        data={speakers}
        renderItem={renderSpeakerCard}
        keyExtractor={(item) => item.identity}
        numColumns={2}
        contentContainerStyle={styles.gridContainer}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  headerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  gridContainer: {
    padding: 8,
    paddingBottom: 80, // 为底部控制栏留空间
  },
  columnWrapper: {
    gap: 8,
    marginBottom: 8,
  },
  speakerCard: {
    flex: 1,
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    padding: 16,
    minHeight: 120,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#3a3a3a',
  },
  speakingCard: {
    borderColor: '#34c759',
    backgroundColor: '#2d2d2d',
  },
  localCard: {
    borderLeftWidth: 3,
    borderLeftColor: '#34c759',
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  speakingAvatar: {
    backgroundColor: '#34c759',
    shadowColor: '#34c759',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  nameText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  waveformSection: {
    alignItems: 'center',
    marginVertical: 8,
    height: 28,
    justifyContent: 'center',
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: 28,
  },
  waveBar: {
    width: 2,
    borderRadius: 1,
    backgroundColor: '#555',
  },
  statusSection: {
    alignItems: 'center',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '500',
  },
  active: {
    color: '#34c759',
  },
  muted: {
    color: '#888',
  },
  audioTracks: {
    display: 'none', // 隐藏实际的音频轨道组件
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2a2a2a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyIconText: {
    fontSize: 36,
  },
  emptyTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#888',
    fontSize: 14,
    textAlign: 'center',
  },
});