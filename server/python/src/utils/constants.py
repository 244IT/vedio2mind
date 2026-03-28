from pathlib import Path

# 项目根目录
PROJECT_ROOT = Path(__file__).parent.parent.parent

# 日志目录
LOG_DIR = PROJECT_ROOT / "log"
LOG_DIR.mkdir(exist_ok=True)

# 输出目录
OUTPUT_DIR = PROJECT_ROOT / "output"
OUTPUT_DIR.mkdir(exist_ok=True)

# 临时文件目录
import tempfile
TEMP_DIR = Path(tempfile.gettempdir()) / "bili2mind"
TEMP_DIR.mkdir(exist_ok=True)