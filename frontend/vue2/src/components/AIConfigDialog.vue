<template>
  <el-dialog
    :visible.sync="visible"
    title="AI 模型配置"
    width="520px"
    custom-class="ai-config-dialog"
    :close-on-click-modal="true"
    @close="handleClose"
  >
    <el-form label-position="top" class="ai-config-form">
      <el-form-item label="模型">
        <el-select
          v-model="config.model"
          placeholder="选择模型"
          class="ai-config-field"
        >
          <el-option
            v-for="option in modelOptions"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="API Key">
        <el-input
          v-model="config.apiKey"
          type="password"
          placeholder="输入您的 API Key..."
          class="ai-config-field"
          show-password
        />
      </el-form-item>
      <el-form-item label="API 端点（可选）">
        <el-input
          v-model="config.endpoint"
          placeholder="https://api.openai.com/v1"
          class="ai-config-field"
        />
      </el-form-item>
      <el-form-item label="温度">
        <el-slider
          v-model="config.temperature"
          :min="0"
          :max="1"
          :step="0.1"
          show-input
        />
      </el-form-item>
      <p class="ai-config-hint">配置仅保存在本地浏览器</p>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: "AIConfigDialog",
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    initialConfig: {
      type: Object,
      default: () => ({
        model: "gpt-4",
        apiKey: "",
        endpoint: "",
        temperature: 0.7,
      }),
    },
  },
  data() {
    return {
      config: {...this.initialConfig},
      modelOptions: [
        {value: "gpt-4", label: "OpenAI GPT-4"},
        {value: "gpt-3.5-turbo", label: "OpenAI GPT-3.5 Turbo"},
        {value: "claude-3", label: "Anthropic Claude 3"},
        {value: "gemini-pro", label: "Google Gemini Pro"},
        {value: "deepseek", label: "DeepSeek"},
        {value: "local", label: "本地模型"},
      ],
    }
  },
  watch: {
    initialConfig: {
      handler(newVal) {
        this.config = {...newVal}
      },
      deep: true,
    },
    visible(newVal) {
      if (newVal) {
        this.config = {...this.initialConfig}
      } else {
        this.$emit("update:visible", false)
      }
    },
  },
  methods: {
    handleClose() {
      this.$emit("update:visible", false)
    },
    handleSave() {
      this.$emit("save", this.config)
    },
  },
}
</script>

<style>
.ai-config-dialog {
  background: rgba(10, 1, 24, 0.95) !important;
  border: 1px solid rgba(34, 211, 238, 0.3) !important;
  border-radius: 16px !important;
}

.ai-config-dialog .el-dialog__header {
  border-bottom: 1px solid rgba(34, 211, 238, 0.2);
  padding: 16px 20px;
}

.ai-config-dialog .el-dialog__title {
  color: #22d3ee !important;
  font-size: 18px;
}

.ai-config-dialog .el-dialog__headerbtn .el-dialog__close {
  color: rgba(255, 255, 255, 0.7);
}

.ai-config-dialog .el-dialog__headerbtn .el-dialog__close:hover {
  color: #22d3ee;
}

.ai-config-dialog .el-dialog__body {
  padding: 24px;
}

.ai-config-form .el-form-item__label {
  color: rgba(255, 255, 255, 0.75);
}

.ai-config-field .el-input__inner,
.ai-config-field .el-textarea__inner {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(34, 211, 238, 0.2);
  color: rgba(255, 255, 255, 0.85);
}

.ai-config-field .el-input__inner:focus,
.ai-config-field .el-textarea__inner:focus {
  border-color: rgba(34, 211, 238, 0.6);
}

.ai-config-hint {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.5);
  font-size: 12px;
}
</style>
