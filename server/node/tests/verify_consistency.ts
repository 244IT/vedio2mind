import axios from 'axios';
import fs from 'fs-extra';
import path from 'path';

const NODE_URL = 'http://localhost:3000';
const PYTHON_URL = 'http://localhost:8000';

interface TestResult {
  name: string;
  nodeStatus: string;
  pythonStatus: string;
  match: boolean;
  details?: string;
}

const results: TestResult[] = [];

async function testEndpoint(
  name: string,
  nodeEndpoint: string,
  pythonEndpoint: string,
  method: 'GET' | 'POST' = 'GET',
  data?: any
): Promise<TestResult> {
  let nodeStatus = 'N/A';
  let pythonStatus = 'N/A';
  let match = false;
  let details = '';

  try {
    const nodeResponse =
      method === 'GET'
        ? await axios.get(`${NODE_URL}${nodeEndpoint}`)
        : await axios.post(`${NODE_URL}${nodeEndpoint}`, data);
    nodeStatus = `${nodeResponse.status}`;
  } catch (error: any) {
    nodeStatus = error.response?.status?.toString() || 'ERROR';
    details = error.message;
  }

  try {
    const pythonResponse =
      method === 'GET'
        ? await axios.get(`${PYTHON_URL}${pythonEndpoint}`)
        : await axios.post(`${PYTHON_URL}${pythonEndpoint}`, data);
    pythonStatus = `${pythonResponse.status}`;
  } catch (error: any) {
    pythonStatus = error.response?.status?.toString() || 'ERROR';
  }

  match = nodeStatus === pythonStatus;

  return { name, nodeStatus, pythonStatus, match, details };
}

async function checkServerHealth(url: string, name: string): Promise<boolean> {
  try {
    const response = await axios.get(`${url}/docs`, { timeout: 5000 });
    console.log(`✅ ${name} server is running (${response.status})`);
    return true;
  } catch (error) {
    console.log(`❌ ${name} server is not reachable`);
    return false;
  }
}

async function runTests() {
  console.log('\n' + '='.repeat(60));
  console.log('Bili2Mind 功能一致性验证测试');
  console.log('='.repeat(60) + '\n');

  console.log('检查服务器状态...\n');

  const nodeHealthy = await checkServerHealth(NODE_URL, 'Node.js');
  const pythonHealthy = await checkServerHealth(PYTHON_URL, 'Python');

  if (!nodeHealthy || !pythonHealthy) {
    console.log('\n请确保两个服务器都在运行:');
    console.log('  Node.js: npm run dev (port 3000)');
    console.log('  Python:  python -m uvicorn src.server.api_server:app --reload --port 8000');
    process.exit(1);
  }

  console.log('\n' + '-'.repeat(60));
  console.log('测试 API 端点一致性');
  console.log('-'.repeat(60) + '\n');

  results.push(await testEndpoint('API Docs', '/docs', '/docs'));

  results.push(
    await testEndpoint(
      'Process Video (missing URL)',
      '/api/process-video',
      '/api/process-video',
      'POST',
      {}
    )
  );

  results.push(
    await testEndpoint(
      'Process Image (missing URL)',
      '/api/process-image',
      '/api/process-image',
      'POST',
      {}
    )
  );

  results.push(
    await testEndpoint(
      'Process Image (with URL)',
      '/api/process-image',
      '/api/process-image',
      'POST',
      { url: 'https://example.com/test.jpg' }
    )
  );

  console.log('\n' + '-'.repeat(60));
  console.log('测试结果');
  console.log('-'.repeat(60) + '\n');

  console.log(
    '测试名称'.padEnd(35) +
      'Node.js'.padEnd(12) +
      'Python'.padEnd(12) +
      '一致'
  );
  console.log('-'.repeat(60));

  let allMatch = true;
  for (const result of results) {
    const matchSymbol = result.match ? '✅' : '❌';
    console.log(
      result.name.padEnd(35) +
        result.nodeStatus.padEnd(12) +
        result.pythonStatus.padEnd(12) +
        matchSymbol
    );
    if (!result.match) allMatch = false;
    if (result.details) {
      console.log(`  详情: ${result.details}`);
    }
  }

  console.log('\n' + '='.repeat(60));
  if (allMatch) {
    console.log('✅ 所有测试通过！Node.js 和 Python 实现一致。');
  } else {
    console.log('❌ 部分测试失败，请检查不一致的地方。');
  }
  console.log('='.repeat(60) + '\n');

  return allMatch;
}

async function compareDirectoryStructure() {
  console.log('\n' + '-'.repeat(60));
  console.log('比较目录结构');
  console.log('-'.repeat(60) + '\n');

  const nodeSrc = 'd:\\study\\ai\\Trae\\bili2mind\\server\\node\\src';
  const pythonSrc = 'd:\\study\\ai\\Trae\\bili2mind\\server\\python\\src';

  const nodeModules = {
    config: 'config/index.ts',
    downloader: 'services/downloader.ts',
    transcriber: 'services/transcriber.ts',
    summarizer: 'services/summarizer.ts',
    mindmap: 'services/mindmap.ts',
    pipeline: 'services/pipeline.ts',
    api: 'routes/index.ts',
    mcp: 'mcp.ts',
    monitor: 'utils/monitor.ts',
    browser: 'utils/browser.ts',
  };

  const pythonModules = {
    config: 'config.py',
    downloader: 'downloader/downloader.py',
    transcriber: 'transcriber/transcriber.py',
    summarizer: 'llm/summarizer.py',
    mindmap: 'mindmap/generator.py',
    pipeline: 'workflow/pipeline.py',
    api: 'server/api_server.py',
    mcp: 'server/mcp_server.py',
    monitor: 'utils/monitor.py',
  };

  console.log('模块对比:');
  console.log('模块'.padEnd(20) + 'Node.js'.padEnd(15) + 'Python'.padEnd(15) + '状态');
  console.log('-'.repeat(60));

  for (const [key, nodePath] of Object.entries(nodeModules)) {
    const pythonPath = pythonModules[key as keyof typeof pythonModules];
    const nodeExists = await fs.pathExists(path.join(nodeSrc, nodePath));
    const pythonExists = await fs.pathExists(path.join(pythonSrc, pythonPath));

    const status = nodeExists && pythonExists ? '✅' : nodeExists ? '⚠️ Python缺失' : '❌ Node缺失';

    console.log(
      key.padEnd(20) +
        (nodeExists ? '✅' : '❌').padEnd(15) +
        (pythonExists ? '✅' : '❌').padEnd(15) +
        status
    );
  }
}

async function main() {
  await compareDirectoryStructure();
  const allMatch = await runTests();

  process.exit(allMatch ? 0 : 1);
}

main().catch(console.error);
