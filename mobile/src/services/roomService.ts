/**
 * 房间服务
 * 负责与后端 Java API 交互，获取 LiveKit Token
 */

import axios, { AxiosInstance } from 'axios';

// 配置 API Base URL
const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8080/api';

// 创建 Axios 实例
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器（可添加认证token等）
apiClient.interceptors.request.use(
  (config) => {
    // 可以在这里添加统一的 token 处理
    // const token = getAuthToken();
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // 统一错误处理
    if (error.response) {
      const { status, data } = error.response;
      console.error(`API Error [${status}]:`, data);

      if (status === 401) {
        // 未授权，可以在这里处理登出逻辑
        // navigateToLogin();
      } else if (status >= 500) {
        return Promise.reject(new Error('服务器错误，请稍后重试'));
      }
    } else if (error.request) {
      return Promise.reject(new Error('网络错误，请检查连接'));
    }

    return Promise.reject(error);
  }
);

// ===== TypeScript 接口定义 =====

export interface JoinRoomRequest {
  userId: string;
  roomId: string;
  isSpeaker: boolean;
  displayName: string;
}

export interface TokenResponse {
  token: string;
  wsUrl: string;
  roomId: string;
  userId: string;
  isSpeaker: boolean;
}

export interface ApplySpeakRequest {
  userId: string;
  roomId: string;
}

export interface SimplifyTokenResponse {
  token: string;
  isSpeaker: boolean;
}

// ===== API 方法 =====

/**
 * 加入房间 - 获取 Token
 * @param request 加入房间请求参数
 * @returns Token 响应
 */
export const joinRoom = async (request: JoinRoomRequest): Promise<TokenResponse> => {
  try {
    const response = await apiClient.post<TokenResponse>('/room/join', request);
    return response;
  } catch (error) {
    throw new Error(`加入房间失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

/**
 * 申请上麦
 * @param request 申请请求参数
 * @returns 新的 Token（包含发言权限）
 */
export const applySpeak = async (request: ApplySpeakRequest): Promise<SimplifyTokenResponse> => {
  try {
    const response = await apiClient.post<SimplifyTokenResponse>('/room/apply-speak', request);
    return response;
  } catch (error) {
    throw new Error(`申请上麦失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

/**
 * 下麦 - 降级为听众
 * @param request 下麦请求参数
 * @returns 新的 Token（不包含发言权限）
 */
export const downgradeAudience = async (request: ApplySpeakRequest): Promise<SimplifyTokenResponse> => {
  try {
    const response = await apiClient.post<SimplifyTokenResponse>('/room/downgrade-audience', request);
    return response;
  } catch (error) {
    throw new Error(`下麦失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

/**
 * 示例：房主操作 - 管理用户
 * 比如静音用户、踢出用户等
 * 注意：这些操作应该在后端验证房主权限
 */

/**
 * 静音指定用户（房主权限）
 * @param roomId 房间ID
 * @param targetUserId 目标用户ID
 */
export const muteUser = async (roomId: string, targetUserId: string): Promise<void> => {
  // 注意：由于 LiveKit 的权限限制，实际静音操作通常需要：
  // 1. 后端调用 LiveKit Admin API
  // 2. 或者通过 DataChannel 发送指令到目标客户端
  try {
    await apiClient.post('/room/admin/mute', { roomId, targetUserId });
  } catch (error) {
    throw new Error(`静音用户失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

/**
 * 踢出用户（房主权限）
 * @param roomId 房间ID
 * @param targetUserId 目标用户ID
 */
export const kickUser = async (roomId: string, targetUserId: string): Promise<void> => {
  try {
    await apiClient.post('/room/admin/kick', { roomId, targetUserId });
  } catch (error) {
    throw new Error(`踢出用户失败: ${error instanceof Error ? error.message : '未知错误'}`);
  }
};

// ===== 工具函数 =====

/**
 * 从 URL 解析房间ID
 * 例如: https://myapp.com/room/abc123 -> abc123
 */
export const extractRoomIdFromUrl = (url: string): string => {
  const parts = url.split('/');
  return parts[parts.length - 1] || 'default-room';
};

/**
 * 生成用户ID（实际项目中应该从登录状态获取）
 */
export const generateUserId = (): string => {
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * 验证房间ID格式
 */
export const validateRoomId = (roomId: string): boolean => {
  return /^[a-zA-Z0-9_-]{3,20}$/.test(roomId);
};

// ===== Hook 版本（可选，如果你使用 React Hook） =====

import { useCallback, useState } from 'react';

/**
 * React Hook: 使用房间服务
 * 简化组件中的 API 调用
 */
export const useRoomService = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleJoinRoom = useCallback(async (request: JoinRoomRequest): Promise<TokenResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await joinRoom(request);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '加入房间失败';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleApplySpeak = useCallback(async (request: ApplySpeakRequest): Promise<SimplifyTokenResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await applySpeak(request);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '申请上麦失败';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDowngradeAudience = useCallback(async (request: ApplySpeakRequest): Promise<SimplifyTokenResponse | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await downgradeAudience(request);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '下麦失败';
      setError(message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    joinRoom: handleJoinRoom,
    applySpeak: handleApplySpeak,
    downgradeAudience: handleDowngradeAudience,
    clearError: () => setError(null),
  };
};