/**
 * LiveKit Audio Chat - API 测试脚本
 * 用于测试 Java 后端 API 接口
 */

const API_BASE_URL = 'http://localhost:8080/api/room';

// 测试数据
const TEST_DATA = {
  userId: 'test_user_' + Date.now(),
  roomId: 'test_room_' + Date.now(),
  displayName: '测试用户',
  isSpeaker: true
};

// ANSI 颜色代码
const COLORS = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

function log(message, color = 'reset') {
  console.log(`${COLORS[color]}${message}${COLORS.reset}`);
}

function printHeader(title) {
  console.log('\n' + '='.repeat(60));
  log(title, 'cyan');
  console.log('='.repeat(60));
}

async function testEndpoint(name, method, url, data = null) {
  printHeader(`测试: ${name}`);

  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    };

    if (data && method !== 'GET') {
      options.body = JSON.stringify(data);
    }

    log(`请求: ${method} ${url}`, 'yellow');
    if (data) {
      console.log('数据:', data);
    }

    const startTime = Date.now();
    const response = await fetch(url, options);
    const duration = Date.now() - startTime;

    log(`状态: ${response.status} ${response.statusText}`, 'cyan');
    log(`耗时: ${duration}ms`, 'cyan');

    if (response.ok) {
      const result = await response.json();
      log('响应数据:', 'green');
      console.log(JSON.stringify(result, null, 2));
      log('✓ 测试通过', 'green');
      return result;
    } else {
      const errorText = await response.text();
      log(`✗ 测试失败: ${errorText}`, 'red');
      return null;
    }
  } catch (error) {
    log(`✗ 请求错误: ${error.message}`, 'red');
    return null;
  }
}

async function runTests() {
  console.log('\n');
  log('🎧 LiveKit Audio Chat - API 测试工具', 'magenta');
  log(`测试服务器: ${API_BASE_URL}`, 'magenta');
  console.log('\n');

  // 测试 1: Join Room (GET Token)
  const joinData = {
    userId: TEST_DATA.userId,
    roomId: TEST_DATA.roomId,
    isSpeaker: TEST_DATA.isSpeaker,
    displayName: TEST_DATA.displayName
  };

  const tokenResponse = await testEndpoint(
    '加入房间 (生成 Token)',
    'POST',
    `${API_BASE_URL}/join`,
    joinData
  );

  if (!tokenResponse) {
    log('\n⚠ 无法继续测试，请检查服务器是否启动', 'red');
    process.exit(1);
  }

  // 测试 2: Apply to Speak
  console.log('\n');
  await testEndpoint(
    '申请上麦',
    'POST',
    `${API_BASE_URL}/apply-speak`,
    {
      userId: TEST_DATA.userId,
      roomId: TEST_DATA.roomId
    }
  );

  // 测试 3: Downgrade to Audience
  console.log('\n');
  await testEndpoint(
    '降级为听众',
    'POST',
    `${API_BASE_URL}/downgrade-audience`,
    {
      userId: TEST_DATA.userId,
      roomId: TEST_DATA.roomId
    }
  );

  // 测试 4: 无效参数测试
  console.log('\n');
  await testEndpoint(
    '错误测试 - 缺少参数',
    'POST',
    `${API_BASE_URL}/join`,
    {
      userId: '',
      roomId: ''
    }
  );

  // 汇总
  printHeader('测试完成');
  log('\n💡 使用方法:', 'cyan');
  log('1. 确保 Java 后端已启动: cd server && mvn spring-boot:run', 'yellow');
  log('2. 确保 LiveKit 已运行: docker compose up -d', 'yellow');
  log('3. 运行本测试: node test-api.js', 'yellow');
  log('4. 启动 Electron: cd desktop && npm run electron:dev', 'yellow');
  console.log('\n');
}

// 运行测试
runTests().catch(console.error);
