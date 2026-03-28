<template>
  <div class="processing-progress">
    <div class="progress-header">
      <div class="progress-title">
        <i class="el-icon-cpu"></i>
        <span>AI 正在处理中</span>
      </div>
      <div class="overall-progress">
        <el-progress
          :percentage="overallProgress"
          :stroke-width="10"
          :show-text="false"
          color="linear-gradient(90deg, #22d3ee, #a855f7)"
        />
        <span class="progress-percent">{{ overallProgress }}%</span>
      </div>
    </div>

    <div class="steps-horizontal">
      <div
        v-for="(step, index) in steps"
        :key="step.key"
        class="step-item"
        :class="{
          'is-active': currentIndex === index,
          'is-completed': step.status === 'completed',
          'is-processing': step.status === 'processing',
          'is-error': step.status === 'error',
        }"
      >
        <div class="step-icon">
          <i v-if="step.status === 'completed'" class="el-icon-check"></i>
          <i v-else-if="step.status === 'error'" class="el-icon-close"></i>
          <i
            v-else-if="step.status === 'processing'"
            class="el-icon-loading"
          ></i>
          <i v-else :class="step.icon"></i>
        </div>
        <span class="step-label">{{ step.label }}</span>
        <div v-if="index < steps.length - 1" class="step-connector">
          <div
            class="connector-line"
            :class="{
              'is-active': step.status === 'completed' || currentIndex > index,
            }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ProcessingProgress",
  props: {
    steps: {
      type: Array,
      default: () => [],
    },
    currentIndex: {
      type: Number,
      default: -1,
    },
    overallProgress: {
      type: Number,
      default: 0,
    },
  },
}
</script>

<style scoped>
.processing-progress {
  background: linear-gradient(
    135deg,
    rgba(34, 211, 238, 0.05),
    rgba(168, 85, 247, 0.05)
  );
  border: 1px solid rgba(168, 85, 247, 0.2);
  border-radius: 16px;
  padding: 28px 40px;
  margin: 20px 0;
  max-width: 900px;
  margin-left: auto;
  margin-right: auto;
}

.progress-header {
  display: flex;
  align-items: center;
  gap: 28px;
  margin-bottom: 32px;
}

.progress-title {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 17px;
  font-weight: 600;
  color: #c084fc;
  white-space: nowrap;
}

.progress-title i {
  font-size: 24px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
}

.overall-progress {
  display: flex;
  align-items: center;
  gap: 18px;
  flex: 1;
}

.overall-progress .el-progress {
  flex: 1;
}

.progress-percent {
  font-size: 17px;
  font-weight: 600;
  color: #22d3ee;
  min-width: 55px;
  text-align: right;
}

.steps-horizontal {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  padding: 0 20px;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  position: relative;
  flex: 1;
  min-width: 0;
}

.step-icon {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(255, 255, 255, 0.2);
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.step-item.is-processing .step-icon {
  background: rgba(34, 211, 238, 0.2);
  border-color: #22d3ee;
  animation: glow 1.5s ease-in-out infinite;
}

.step-item.is-completed .step-icon {
  background: rgba(34, 197, 94, 0.2);
  border-color: #22c55e;
}

.step-item.is-error .step-icon {
  background: rgba(239, 68, 68, 0.2);
  border-color: #ef4444;
}

@keyframes glow {
  0%,
  100% {
    box-shadow: 0 0 5px rgba(34, 211, 238, 0.5);
  }
  50% {
    box-shadow: 0 0 20px rgba(34, 211, 238, 0.8);
  }
}

.step-icon i {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.5);
}

.step-item.is-processing .step-icon i {
  color: #22d3ee;
}

.step-item.is-completed .step-icon i {
  color: #22c55e;
}

.step-item.is-error .step-icon i {
  color: #ef4444;
}

.step-label {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  text-align: center;
  white-space: nowrap;
  line-height: 1.4;
}

.step-item.is-active .step-label {
  color: #22d3ee;
  font-weight: 500;
}

.step-item.is-completed .step-label {
  color: rgba(255, 255, 255, 0.75);
}

.step-connector {
  position: absolute;
  top: 21px;
  left: calc(50% + 22px);
  width: calc(100% - 44px + 20px);
  height: 2px;
}

.connector-line {
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.15);
  transition: background 0.3s ease;
}

.connector-line.is-active {
  background: linear-gradient(90deg, #22c55e, #22d3ee);
}
</style>
