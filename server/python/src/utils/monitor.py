import time
import asyncio
import functools
import tracemalloc
import logging
import contextvars
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, field

logger = logging.getLogger("performance_monitor")

@dataclass
class PerformanceMetrics:
    name: str
    start_time: float = 0.0
    end_time: float = 0.0
    duration: float = 0.0
    memory_start: float = 0.0
    memory_end: float = 0.0
    memory_peak: float = 0.0  # Global peak at the end of this step (MB)
    
    @property
    def memory_used(self) -> float:
        """Memory difference (end - start) in MB"""
        return (self.memory_end - self.memory_start) / (1024 * 1024)

# ContextVars for request-scoped storage
_metrics_ctx = contextvars.ContextVar("performance_metrics", default=None)
_active_ctx = contextvars.ContextVar("performance_active", default=False)

class PerformanceMonitor:
    """
    Performance Monitor using ContextVars to support concurrent request tracking.
    """

    @classmethod
    def start_monitoring(cls):
        """Start monitoring session for the current context"""
        _metrics_ctx.set([])
        _active_ctx.set(True)
        # tracemalloc is process-global. We start it if not running.
        if not tracemalloc.is_tracing():
            tracemalloc.start()
        logger.info("Performance monitoring started (Context Local)")

    @classmethod
    def stop_monitoring(cls):
        """Stop monitoring session for the current context"""
        _active_ctx.set(False)
        # We do NOT stop tracemalloc here because other concurrent requests might be using it.
        # In a real server, we might leave it running or use reference counting.
        # For simplicity, we leave it running.
        logger.info("Performance monitoring stopped (Context Local)")

    @classmethod
    def record_metric(cls, metric: PerformanceMetrics):
        if _active_ctx.get():
            metrics = _metrics_ctx.get()
            if metrics is not None:
                metrics.append(metric)

    @classmethod
    def generate_report(cls) -> str:
        metrics = _metrics_ctx.get()
        if not metrics:
            return "No performance metrics recorded."

        # Sort by start time
        sorted_metrics = sorted(metrics, key=lambda x: x.start_time)
        
        if not sorted_metrics:
             return "No metrics to report."

        # Calculate total duration from the very first start to the very last end
        first_start = min(m.start_time for m in sorted_metrics)
        last_end = max(m.end_time for m in sorted_metrics)
        total_duration = last_end - first_start

        report = []
        report.append("=" * 80)
        report.append("🔍 性能监控与耗时统计报告")
        report.append("=" * 80)
        # Columns: Step Name, Duration, % of Total, Memory Usage (Delta), Memory Peak
        report.append(f"{'步骤名称':<25} | {'耗时(s)':<10} | {'占比(%)':<8} | {'内存增长(MB)':<12} | {'当前峰值(MB)':<12}")
        report.append("-" * 80)

        for metric in sorted_metrics:
            percentage = (metric.duration / total_duration * 100) if total_duration > 0 else 0.0
            # Memory peak is in bytes, convert to MB
            peak_mb = metric.memory_peak / (1024 * 1024)
            
            report.append(
                f"{metric.name:<25} | "
                f"{metric.duration:<10.4f} | "
                f"{percentage:<8.1f}% | "
                f"{metric.memory_used:<12.2f} | "
                f"{peak_mb:<12.2f}"
            )

        report.append("-" * 80)
        report.append(f"总耗时: {total_duration:.4f}s")
        report.append("=" * 80)
        
        return "\n".join(report)

def time_monitor(name: Optional[str] = None):
    """
    Decorator for performance monitoring.
    Supports both sync and async functions.
    """
    def decorator(func):
        nonlocal name
        task_name = name if name else func.__name__

        @functools.wraps(func)
        async def async_wrapper(*args, **kwargs):
            if not _active_ctx.get():
                return await func(*args, **kwargs)

            metric = PerformanceMetrics(name=task_name)
            metric.start_time = time.perf_counter()
            if tracemalloc.is_tracing():
                metric.memory_start = tracemalloc.get_traced_memory()[0]
            
            try:
                result = await func(*args, **kwargs)
                return result
            finally:
                metric.end_time = time.perf_counter()
                metric.duration = metric.end_time - metric.start_time
                
                if tracemalloc.is_tracing():
                    current, peak = tracemalloc.get_traced_memory()
                    metric.memory_end = current
                    metric.memory_peak = peak
                
                PerformanceMonitor.record_metric(metric)

        @functools.wraps(func)
        def sync_wrapper(*args, **kwargs):
            if not _active_ctx.get():
                return func(*args, **kwargs)

            metric = PerformanceMetrics(name=task_name)
            metric.start_time = time.perf_counter()
            if tracemalloc.is_tracing():
                metric.memory_start = tracemalloc.get_traced_memory()[0]

            try:
                result = func(*args, **kwargs)
                return result
            finally:
                metric.end_time = time.perf_counter()
                metric.duration = metric.end_time - metric.start_time
                
                if tracemalloc.is_tracing():
                    current, peak = tracemalloc.get_traced_memory()
                    metric.memory_end = current
                    metric.memory_peak = peak
                
                PerformanceMonitor.record_metric(metric)

        if asyncio.iscoroutinefunction(func):
            return async_wrapper
        else:
            return sync_wrapper
    return decorator

class TimeContext:
    """Context manager for monitoring specific code blocks"""
    def __init__(self, name: str):
        self.name = name
        self.metric = PerformanceMetrics(name=name)

    def __enter__(self):
        if _active_ctx.get():
            self.metric.start_time = time.perf_counter()
            if tracemalloc.is_tracing():
                self.metric.memory_start = tracemalloc.get_traced_memory()[0]
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if _active_ctx.get():
            self.metric.end_time = time.perf_counter()
            self.metric.duration = self.metric.end_time - self.metric.start_time
            
            if tracemalloc.is_tracing():
                current, peak = tracemalloc.get_traced_memory()
                self.metric.memory_end = current
                self.metric.memory_peak = peak
            
            PerformanceMonitor.record_metric(self.metric)
            
    async def __aenter__(self):
        self.__enter__()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        self.__exit__(exc_type, exc_val, exc_tb)
