#!/usr/bin/env node
import { runMcpServer } from './mcp';

runMcpServer().catch((error) => {
  console.error('MCP Server error:', error);
  process.exit(1);
});
