import asyncio
import sys
import os

# 将 src 目录添加到 Python 路径，以便可以直接运行
sys.path.append(os.path.join(os.path.dirname(__file__), "src"))

from src.server.mcp_server import main

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        pass
    except Exception as e:
        print(f"Server crashed: {e}", file=sys.stderr)
        sys.exit(1)