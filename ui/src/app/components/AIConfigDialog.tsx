import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Sparkles, Key, Zap, Save } from "lucide-react";

interface AIConfig {
  model: string;
  apiKey: string;
  endpoint?: string;
  temperature?: number;
}

interface AIConfigDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: AIConfig;
  onSave: (config: AIConfig) => void;
}

export function AIConfigDialog({
  open,
  onOpenChange,
  config,
  onSave,
}: AIConfigDialogProps) {
  const [localConfig, setLocalConfig] = useState<AIConfig>(config);

  const handleSave = () => {
    onSave(localConfig);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900 border-2 border-cyan-500/30 shadow-[0_0_30px_rgba(34,211,238,0.3)] text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-cyan-400" />
            AI 模型配置
          </DialogTitle>
          <DialogDescription className="text-cyan-300/70">
            配置您的 AI 分析引擎参数
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* AI Model Selection */}
          <div className="space-y-2">
            <Label
              htmlFor="model"
              className="text-cyan-300 flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              AI 模型
            </Label>
            <Select
              value={localConfig.model}
              onValueChange={(value) =>
                setLocalConfig({ ...localConfig, model: value })
              }
            >
              <SelectTrigger
                id="model"
                className="bg-black/40 border-cyan-500/30 text-cyan-100 focus:border-cyan-400 focus:ring-cyan-400/50"
              >
                <SelectValue placeholder="选择 AI 模型" />
              </SelectTrigger>
              <SelectContent className="bg-slate-900 border-cyan-500/30 text-cyan-100">
                <SelectItem
                  value="gpt-4"
                  className="focus:bg-cyan-500/20 focus:text-cyan-100"
                >
                  OpenAI GPT-4
                </SelectItem>
                <SelectItem
                  value="gpt-3.5-turbo"
                  className="focus:bg-cyan-500/20 focus:text-cyan-100"
                >
                  OpenAI GPT-3.5 Turbo
                </SelectItem>
                <SelectItem
                  value="claude-3"
                  className="focus:bg-cyan-500/20 focus:text-cyan-100"
                >
                  Anthropic Claude 3
                </SelectItem>
                <SelectItem
                  value="gemini-pro"
                  className="focus:bg-cyan-500/20 focus:text-cyan-100"
                >
                  Google Gemini Pro
                </SelectItem>
                <SelectItem
                  value="deepseek"
                  className="focus:bg-cyan-500/20 focus:text-cyan-100"
                >
                  DeepSeek
                </SelectItem>
                <SelectItem
                  value="local"
                  className="focus:bg-cyan-500/20 focus:text-cyan-100"
                >
                  本地模型
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* API Key */}
          <div className="space-y-2">
            <Label
              htmlFor="apiKey"
              className="text-cyan-300 flex items-center gap-2"
            >
              <Key className="w-4 h-4" />
              API Key
            </Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="输入您的 API Key..."
              value={localConfig.apiKey}
              onChange={(e) =>
                setLocalConfig({ ...localConfig, apiKey: e.target.value })
              }
              className="bg-black/40 border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/40 focus:border-cyan-400 focus:ring-cyan-400/50 font-mono"
            />
            <p className="text-xs text-purple-400/60">
              🔒 您的 API Key 仅保存在本地浏览器中，不会上传到服务器
            </p>
          </div>

          {/* API Endpoint (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="endpoint" className="text-cyan-300">
              API 端点 <span className="text-purple-400/60">(可选)</span>
            </Label>
            <Input
              id="endpoint"
              type="url"
              placeholder="https://api.openai.com/v1"
              value={localConfig.endpoint || ""}
              onChange={(e) =>
                setLocalConfig({ ...localConfig, endpoint: e.target.value })
              }
              className="bg-black/40 border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/40 focus:border-cyan-400 focus:ring-cyan-400/50 font-mono text-sm"
            />
          </div>

          {/* Temperature */}
          <div className="space-y-2">
            <Label htmlFor="temperature" className="text-cyan-300">
              Temperature <span className="text-purple-400/60">(可选)</span>
            </Label>
            <div className="flex items-center gap-4">
              <Input
                id="temperature"
                type="number"
                min="0"
                max="2"
                step="0.1"
                placeholder="0.7"
                value={localConfig.temperature || ""}
                onChange={(e) =>
                  setLocalConfig({
                    ...localConfig,
                    temperature: parseFloat(e.target.value) || undefined,
                  })
                }
                className="bg-black/40 border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/40 focus:border-cyan-400 focus:ring-cyan-400/50"
              />
              <span className="text-xs text-cyan-400/60 whitespace-nowrap">
                0.0 - 2.0
              </span>
            </div>
            <p className="text-xs text-purple-400/60">
              控制生成的随机性，值越高越随机
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t border-cyan-500/20">
          <Button
            onClick={() => onOpenChange(false)}
            className="flex-1 bg-slate-700/50 hover:bg-slate-600/50 text-cyan-100 border border-cyan-500/20"
          >
            取消
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white border-0 shadow-[0_0_15px_rgba(34,211,238,0.5)]"
          >
            <Save className="w-4 h-4 mr-2" />
            保存配置
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
