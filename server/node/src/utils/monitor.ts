export interface PerformanceMetrics {
  name: string
  startTime: number
  endTime: number
  duration: number
  memoryStart: number
  memoryEnd: number
  memoryPeak: number
}

export class PerformanceMonitor {
  private static metrics: PerformanceMetrics[] = []
  private static active: boolean = false

  static startMonitoring(): void {
    this.metrics = []
    this.active = true
  }

  static stopMonitoring(): void {
    this.active = false
  }

  static recordMetric(metric: PerformanceMetrics): void {
    if (this.active) {
      this.metrics.push(metric)
    }
  }

  static getMetrics(): PerformanceMetrics[] {
    return [...this.metrics]
  }

  static getStatistics() {
    if (this.metrics.length === 0) {
      return {
        totalOperations: 0,
        successfulOperations: 0,
        failedOperations: 0,
        averageDuration: 0,
        minDuration: 0,
        maxDuration: 0,
        totalDuration: 0,
      }
    }

    const durations = this.metrics.map((m) => m.duration)
    const successful = this.metrics.filter((m) => m.memoryPeak > 0).length

    return {
      totalOperations: this.metrics.length,
      successfulOperations: successful,
      failedOperations: this.metrics.length - successful,
      averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
      minDuration: Math.min(...durations),
      maxDuration: Math.max(...durations),
      totalDuration: durations.reduce((a, b) => a + b, 0),
    }
  }

  static generateReport(): string {
    if (this.metrics.length === 0) {
      return "No performance metrics recorded."
    }

    const sortedMetrics = [...this.metrics].sort(
      (a, b) => a.startTime - b.startTime,
    )

    const firstStart = Math.min(...sortedMetrics.map((m) => m.startTime))
    const lastEnd = Math.max(...sortedMetrics.map((m) => m.endTime))
    const totalDuration = lastEnd - firstStart

    const report: string[] = []
    report.push("=".repeat(80))
    report.push("Performance Monitoring Report")
    report.push("=".repeat(80))
    report.push(
      "Step Name".padEnd(25) +
        " | " +
        "Time(s)".padEnd(10) +
        " | " +
        "Percent(%)".padEnd(10) +
        " | " +
        "Memory(MB)".padEnd(12),
    )
    report.push("-".repeat(80))

    for (const metric of sortedMetrics) {
      const percentage =
        totalDuration > 0 ? (metric.duration / totalDuration) * 100 : 0.0
      const memoryUsed = (metric.memoryEnd - metric.memoryStart) / (1024 * 1024)
      const peakMb = metric.memoryPeak / (1024 * 1024)

      report.push(
        metric.name.padEnd(25) +
          " | " +
          (metric.duration / 1000).toFixed(4).padEnd(10) +
          " | " +
          percentage.toFixed(1).padEnd(10) +
          " | " +
          peakMb.toFixed(2).padEnd(12),
      )
    }

    report.push("-".repeat(80))
    report.push(`Total Time: ${(totalDuration / 1000).toFixed(4)}s`)
    report.push("=".repeat(80))

    return report.join("\n")
  }
}

export function timeMonitor(name?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: TypedPropertyDescriptor<any>,
  ): TypedPropertyDescriptor<any> {
    const originalMethod = descriptor.value
    const taskName = name || propertyKey

    descriptor.value = async function (...args: any[]) {
      if (!PerformanceMonitor["active"]) {
        return originalMethod.apply(this, args)
      }

      const metric: PerformanceMetrics = {
        name: taskName,
        startTime: performance.now(),
        endTime: 0,
        duration: 0,
        memoryStart: process.memoryUsage().heapUsed,
        memoryEnd: 0,
        memoryPeak: 0,
      }

      try {
        const result = await originalMethod.apply(this, args)
        return result
      } finally {
        metric.endTime = performance.now()
        metric.duration = metric.endTime - metric.startTime
        const mem = process.memoryUsage()
        metric.memoryEnd = mem.heapUsed
        metric.memoryPeak = mem.heapUsed
        PerformanceMonitor.recordMetric(metric)
      }
    }

    return descriptor
  }
}

export class TimeContext {
  private metric: PerformanceMetrics

  constructor(private name: string) {
    this.metric = {
      name,
      startTime: 0,
      endTime: 0,
      duration: 0,
      memoryStart: 0,
      memoryEnd: 0,
      memoryPeak: 0,
    }
  }

  start(): void {
    if (PerformanceMonitor["active"]) {
      this.metric.startTime = performance.now()
      this.metric.memoryStart = process.memoryUsage().heapUsed
    }
  }

  end(): void {
    if (PerformanceMonitor["active"]) {
      this.metric.endTime = performance.now()
      this.metric.duration = this.metric.endTime - this.metric.startTime
      const mem = process.memoryUsage()
      this.metric.memoryEnd = mem.heapUsed
      this.metric.memoryPeak = mem.heapUsed
      PerformanceMonitor.recordMetric(this.metric)
    }
  }
}
