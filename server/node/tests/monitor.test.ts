import {PerformanceMonitor, TimeContext} from "../src/utils/monitor"

describe("PerformanceMonitor", () => {
  beforeEach(() => {
    PerformanceMonitor.stopMonitoring()
    ;(PerformanceMonitor as any).metrics = []
  })

  it("should start and stop monitoring", () => {
    PerformanceMonitor.startMonitoring()
    expect((PerformanceMonitor as any).active).toBe(true)

    PerformanceMonitor.stopMonitoring()
    expect((PerformanceMonitor as any).active).toBe(false)
  })

  it("should record metrics when active", () => {
    PerformanceMonitor.startMonitoring()

    PerformanceMonitor.recordMetric({
      name: "test-operation",
      startTime: Date.now(),
      endTime: Date.now() + 100,
      duration: 100,
      memoryStart: 0,
      memoryEnd: 0,
      memoryPeak: 0,
    })

    expect((PerformanceMonitor as any).metrics.length).toBe(1)
    expect((PerformanceMonitor as any).metrics[0].name).toBe("test-operation")
    expect((PerformanceMonitor as any).metrics[0].duration).toBe(100)
  })

  it("should not record metrics when inactive", () => {
    PerformanceMonitor.stopMonitoring()

    PerformanceMonitor.recordMetric({
      name: "test-operation",
      startTime: Date.now(),
      endTime: Date.now() + 100,
      duration: 100,
      memoryStart: 0,
      memoryEnd: 0,
      memoryPeak: 0,
    })

    expect((PerformanceMonitor as any).metrics.length).toBe(0)
  })

  it("should generate report", () => {
    PerformanceMonitor.startMonitoring()

    PerformanceMonitor.recordMetric({
      name: "operation-1",
      startTime: 1000,
      endTime: 1100,
      duration: 100,
      memoryStart: 0,
      memoryEnd: 0,
      memoryPeak: 100,
    })

    PerformanceMonitor.recordMetric({
      name: "operation-2",
      startTime: 1100,
      endTime: 1250,
      duration: 150,
      memoryStart: 0,
      memoryEnd: 0,
      memoryPeak: 200,
    })

    const report = PerformanceMonitor.generateReport()

    expect(report).toContain("Performance Monitoring Report")
    expect(report).toContain("operation-1")
    expect(report).toContain("operation-2")
  })

  it("should calculate statistics correctly", () => {
    PerformanceMonitor.startMonitoring()

    for (let i = 1; i <= 5; i++) {
      PerformanceMonitor.recordMetric({
        name: `operation-${i}`,
        startTime: 1000 * i,
        endTime: 1000 * i + i * 10,
        duration: i * 10,
        memoryStart: 0,
        memoryEnd: 0,
        memoryPeak: i * 100,
      })
    }

    const stats = PerformanceMonitor.getStatistics()

    expect(stats.totalOperations).toBe(5)
    expect(stats.averageDuration).toBe(30)
    expect(stats.minDuration).toBe(10)
    expect(stats.maxDuration).toBe(50)
  })
})

describe("TimeContext", () => {
  beforeEach(() => {
    PerformanceMonitor.startMonitoring()
    ;(PerformanceMonitor as any).metrics = []
  })

  afterEach(() => {
    PerformanceMonitor.stopMonitoring()
  })

  it("should measure execution time with TimeContext", async () => {
    const timeContext = new TimeContext("test-operation")
    timeContext.start()

    await new Promise((resolve) => setTimeout(resolve, 50))

    timeContext.end()

    expect((PerformanceMonitor as any).metrics.length).toBe(1)
    expect((PerformanceMonitor as any).metrics[0].name).toBe("test-operation")
    expect(
      (PerformanceMonitor as any).metrics[0].duration,
    ).toBeGreaterThanOrEqual(50)
  })
})
