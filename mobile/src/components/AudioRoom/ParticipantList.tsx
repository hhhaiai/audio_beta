import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity
} from 'react-native';
import { Participant } from 'livekit-client';

interface ParticipantListProps {
  participants: Participant[];
  currentUserId: string;
  isHost: boolean;
  onMuteUser?: (participant: Participant) => void;
  onKickUser?: (participant: Participant) => void;
}

/**
 * 麦上用户列表组件
 * 展示当前房间内所有参与者及其状态
 */
export const ParticipantList: React.FC<ParticipantListProps> = ({
  participants,
  currentUserId,
  isHost,
  onMuteUser,
  onKickUser
}) => {
  // 获取参与者状态
  const getParticipantStatus = (participant: Participant) => {
    const isSpeaking = participant.isSpeaking;
    const isLocal = participant.isLocal;

    let status = '';
    if (participant.permissions?.canPublish) {
      status = isSpeaking ? '🎤 发言中' : '🎤 已上麦';
    } else {
      status = '👂 听众';
    }

    if (isLocal) {
      status += ' (你)';
    }

    return status;
  };

  // 获取音量等级（0-3）
  const getAudioLevel = (participant: Participant): number => {
    if (!participant.isSpeaking) return 0;
    // LiveKit 提供 audioLevel (0.0 - 1.0)
    const level = participant.audioLevel || 0;
    if (level > 0.7) return 3;
    if (level > 0.3) return 2;
    return 1;
  };

  const renderAudioWave = (level: number) => {
    const bars = [1, 2, 3, 4];
    return (
      <View style={styles.waveContainer}>
        {bars.map((bar, index) => (
          <View
            key={bar}
            style={[
              styles.waveBar,
              {
                height: 6 + (index + 1) * (level > 0 ? (level * 3) : 1),
                backgroundColor: level > 0 ? '#34c759' : '#666'
              }
            ]}
          />
        ))}
      </View>
    );
  };

  const renderParticipantItem = (participant: Participant) => {
    const isLocal = participant.isLocal;
    const audioLevel = getAudioLevel(participant);
    const status = getParticipantStatus(participant);
    const isMuted = !participant.isMicrophoneEnabled;

    return (
      <View
        key={participant.identity}
        style={[
          styles.participantItem,
          isLocal && styles.localParticipant
        ]}
      >
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {participant.name?.charAt(0) || participant.identity.charAt(0).toUpperCase()}
            </Text>
          </View>
          {/* 音波动画 */}
          {renderAudioWave(audioLevel)}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.nameText} numberOfLines={1}>
            {participant.name || participant.identity}
          </Text>
          <Text style={styles.statusText}>{status}</Text>
          {isMuted && (
            <Text style={styles.mutedText}>🔇 已静音</Text>
          )}
        </View>

        {/* 房主操作按钮 */}
        {isHost && !isLocal && (
          <View style={styles.actionButtons}>
            {onMuteUser && participant.isMicrophoneEnabled && (
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => onMuteUser(participant)}
              >
                <Text style={styles.actionButtonText}>静音</Text>
              </TouchableOpacity>
            )}
            {onKickUser && (
              <TouchableOpacity
                style={[styles.actionButton, styles.kickButton]}
                onPress={() => onKickUser(participant)}
              >
                <Text style={styles.actionButtonText}>踢出</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  };

  // 按角色排序：发言者在前，听众在后
  const sortedParticipants = [...participants].sort((a, b) => {
    const aCanPublish = a.permissions?.canPublish ? 1 : 0;
    const bCanPublish = b.permissions?.canPublish ? 1 : 0;
    return bCanPublish - aCanPublish;
  });

  // 统计信息
  const speakerCount = participants.filter(p => p.permissions?.canPublish).length;
  const audienceCount = participants.length - speakerCount;

  return (
    <View style={styles.container}>
      {/* 统计信息栏 */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          在线 {participants.length} 人
        </Text>
        <View style={styles.statsCounts}>
          <Text style={[styles.countText, styles.speakerCount]}>
            麦上 {speakerCount}
          </Text>
          <Text style={[styles.countText, styles.audienceCount]}>
            听众 {audienceCount}
          </Text>
        </View>
      </View>

      {/* 用户列表 */}
      <ScrollView style={styles.listContainer}>
        {sortedParticipants.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无参与者</Text>
          </View>
        ) : (
          sortedParticipants.map(participant => renderParticipantItem(participant))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2a2a2a',
  },
  statsBar: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statsText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  statsCounts: {
    flexDirection: 'row',
    gap: 8,
  },
  countText: {
    fontSize: 11,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: 'hidden',
  },
  speakerCount: {
    backgroundColor: '#34c759',
    color: '#000',
  },
  audienceCount: {
    backgroundColor: '#555',
    color: '#ccc',
  },
  listContainer: {
    flex: 1,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#888',
    fontSize: 14,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3a3a3a',
    gap: 8,
  },
  localParticipant: {
    backgroundColor: '#2d2d2d',
    borderLeftWidth: 3,
    borderLeftColor: '#34c759',
  },
  avatarContainer: {
    alignItems: 'center',
    gap: 4,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  waveContainer: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'flex-end',
    height: 8,
    width: 16,
  },
  waveBar: {
    width: 2,
    borderRadius: 1,
  },
  infoContainer: {
    flex: 1,
    gap: 2,
  },
  nameText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  statusText: {
    color: '#999',
    fontSize: 11,
  },
  mutedText: {
    color: '#ff3b30',
    fontSize: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    backgroundColor: '#555',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  kickButton: {
    backgroundColor: '#ff3b30',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '500',
  },
});