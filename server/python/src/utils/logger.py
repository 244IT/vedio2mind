import logging
import datetime
from .constants import LOG_DIR

def setup_logger(name="bili2mind"):
    # 使用当前时间生成日志文件名 (YYYYMMDDhhmmss)
    current_time = datetime.datetime.now().strftime("%Y%m%d%H%M%S")
    log_filename = f"err-{current_time}.log"
    log_path = LOG_DIR / log_filename

    # 配置 logging
    logger = logging.getLogger(name)
    logger.setLevel(logging.INFO)
    
    # 防止重复添加 handler
    if not logger.handlers:
        # 文件 Handler - 只记录 ERROR 及以上级别
        # delay=True 表示只有在真正有日志写入时才创建文件
        file_handler = logging.FileHandler(log_path, encoding='utf-8', delay=True)
        file_handler.setLevel(logging.ERROR)
        file_formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
        file_handler.setFormatter(file_formatter)
        logger.addHandler(file_handler)

        # 控制台 Handler - 记录 INFO 及以上级别
        console_handler = logging.StreamHandler()
        console_handler.setLevel(logging.INFO)
        console_formatter = logging.Formatter('%(message)s') # 控制台只输出消息内容，保持清爽
        console_handler.setFormatter(console_formatter)
        logger.addHandler(console_handler)
    
    return logger

# 全局 logger
logger = setup_logger()