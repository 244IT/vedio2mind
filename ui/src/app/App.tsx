import { useState, useRef } from "react";
import { FileUploader } from "./components/FileUploader";
import { SummaryPanel } from "./components/SummaryPanel";
import { MindMap } from "./components/MindMap";
import { MediaList, MediaItem } from "./components/MediaList";
import { EasterEggDialog } from "./components/EasterEggDialog";
import { AIConfigDialog } from "./components/AIConfigDialog";
import { Zap, TrendingUp, Settings } from "lucide-react";
import { Button } from "./components/ui/button";

// AI Config interface
interface AIConfig {
  model: string;
  apiKey: string;
  endpoint?: string;
  temperature?: number;
}

// Mock data for demonstration
const mockSummaryData = {
  title: "人工智能的未来发展趋势",
  duration: "15:32",
  tags: ["AI", "技术", "未来", "深度学习"],
  summary:
    "本视频深入探讨了人工智能技术的发展历程和未来趋势。从早期的符号主义到现代的深度学习，AI技术已经在各个领域取得了突破性进展。视频重点讨论了大语言模型、计算机视觉、强化学习等前沿技术，以及它们在医疗、教育、自动驾驶等行业的实际应用。同时也探讨了AI发展过程中面临的伦理挑战和监管问题。",
  keyPoints: [
    "大语言模型（LLM）正在改变人机交互方式，GPT系列模型展现了惊人的语言理解和生成能力",
    "计算机视觉技术在自动驾驶、医学影像诊断等领域取得重大突破，准确率已超越人类专家",
    "强化学习在游戏AI、机器人控制等复杂决策场景中表现优异，AlphaGo是典型代表",
    "AI伦理和安全问题日益受到重视，需要建立完善的监管框架和技术标准",
    "量子计算与AI的结合可能带来下一次技术革命，大幅提升计算能力",
  ],
};

const mockMindMapData = {
  id: "root",
  label: "AI 未来发展",
  children: [
    {
      id: "tech",
      label: "核心技术",
      children: [
        { id: "llm", label: "大语言模型" },
        { id: "cv", label: "计算机视觉" },
        { id: "rl", label: "强化学习" },
      ],
    },
    {
      id: "applications",
      label: "应用领域",
      children: [
        { id: "medical", label: "医疗健康" },
        { id: "education", label: "智慧教育" },
        { id: "autonomous", label: "自动驾驶" },
      ],
    },
    {
      id: "challenges",
      label: "面临挑战",
      children: [
        { id: "ethics", label: "伦理问题" },
        { id: "security", label: "安全风险" },
        { id: "regulation", label: "监管框架" },
      ],
    },
  ],
};

function App() {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const [showAIConfig, setShowAIConfig] = useState(false);
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    model: "gpt-4",
    apiKey: "",
    endpoint: "",
    temperature: 0.7,
  });

  // Easter egg click tracking
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const selectedMedia = mediaItems.find(item => item.id === selectedMediaId);

  const handleSaveAIConfig = (config: AIConfig) => {
    setAiConfig(config);
    // Save to localStorage for persistence
    localStorage.setItem('ai-config', JSON.stringify(config));
    console.log('AI Config saved:', config);
  };

  const addMediaItem = (name: string, src: string, type: "audio" | "video") => {
    const newItem: MediaItem = {
      id: Date.now().toString() + Math.random().toString(36).substring(7),
      name,
      src,
      type,
      status: "pending",
      progress: 0,
      timestamp: Date.now(),
    };

    setMediaItems(prev => [...prev, newItem]);
    
    // If this is the first item, select it automatically
    if (mediaItems.length === 0) {
      setSelectedMediaId(newItem.id);
    }

    // Start analysis simulation
    simulateAnalysis(newItem.id);
    
    return newItem.id;
  };

  const handleFileSelect = (file: File) => {
    const url = URL.createObjectURL(file);
    const type = file.type.startsWith("video/") ? "video" : "audio";
    addMediaItem(file.name, url, type);
  };

  const handleUrlSubmit = (url: string) => {
    const type = url.match(/\.(mp3|wav|ogg|m4a)$/i) ? "audio" : "video";
    const name = url.split('/').pop() || url;
    addMediaItem(name, url, type);
  };

  const handleBatchFilesSelect = (files: File[]) => {
    files.forEach((file, index) => {
      setTimeout(() => {
        const url = URL.createObjectURL(file);
        const type = file.type.startsWith("video/") ? "video" : "audio";
        addMediaItem(file.name, url, type);
      }, index * 100); // Stagger the additions slightly
    });
  };

  const handleBatchUrlsSubmit = (urls: string[]) => {
    urls.forEach((url, index) => {
      setTimeout(() => {
        const type = url.match(/\.(mp3|wav|ogg|m4a)$/i) ? "audio" : "video";
        const name = url.split('/').pop() || url;
        addMediaItem(name, url, type);
      }, index * 100); // Stagger the additions slightly
    });
  };

  const simulateAnalysis = (itemId: string) => {
    // Update status to analyzing
    setMediaItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, status: "analyzing" as const } : item
    ));

    // Simulate progress
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      setMediaItems(prev => prev.map(item => 
        item.id === itemId ? { ...item, progress } : item
      ));

      if (progress >= 100) {
        clearInterval(interval);
        // Mark as completed
        setMediaItems(prev => prev.map(item => 
          item.id === itemId ? { ...item, status: "completed" as const, progress: 100 } : item
        ));
      }
    }, 200);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      {/* Cyberpunk Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>
      </div>

      {/* Header */}
      <header className="relative border-b border-cyan-500/20 bg-black/30 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div 
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => {
                clickCountRef.current++;
                if (clickCountRef.current >= 3) {
                  setShowEasterEgg(true);
                  clickCountRef.current = 0;
                  if (clickTimerRef.current) {
                    clearTimeout(clickTimerRef.current);
                  }
                } else {
                  if (clickTimerRef.current) {
                    clearTimeout(clickTimerRef.current);
                  }
                  clickTimerRef.current = setTimeout(() => {
                    clickCountRef.current = 0;
                  }, 2000);
                }
              }}
            >
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-lg shadow-[0_0_20px_rgba(34,211,238,0.4)] group-hover:shadow-[0_0_30px_rgba(236,72,153,0.6)] transition-all">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 group-hover:from-pink-400 group-hover:via-rose-400 group-hover:to-purple-400 transition-all">
                  Vedio2Mind
                </h1>
                <p className="text-sm text-cyan-400/60">AI-Powered Media Analysis Platform • Author CHH</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 rounded-lg">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span className="text-sm text-cyan-300">在线分析中</span>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
              </div>
              
              {/* Daily Usage Display */}
              <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/30 rounded-lg">
                <span className="text-xs text-pink-300/60 whitespace-nowrap">今日免费/已分析</span>
                <div className="flex items-center gap-1">
                  <span className="text-sm font-mono text-pink-300/80">66</span>
                  <span className="text-xs text-pink-400/60">/</span>
                  <span className="text-sm font-mono text-pink-400">10</span>
                  <span className="text-xs text-pink-300/60">次</span>
                </div>
              </div>
              
              {/* AI Config Button */}
              <Button
                onClick={() => setShowAIConfig(true)}
                className="p-2 bg-gradient-to-br from-purple-500/20 to-cyan-500/20 hover:from-purple-500/40 hover:to-cyan-500/40 border border-purple-500/30 hover:border-purple-400/50 transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)]"
                title="AI 模型配置"
              >
                <Settings className="w-5 h-5 text-purple-300" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative container mx-auto px-6 py-12">
        <div className="space-y-8">
          {/* Upload Section */}
          <section>
            <FileUploader 
              onFileSelect={handleFileSelect} 
              onUrlSubmit={handleUrlSubmit}
              onBatchFilesSelect={handleBatchFilesSelect}
              onBatchUrlsSubmit={handleBatchUrlsSubmit}
            />
          </section>

          {/* Media List */}
          {mediaItems.length > 0 && (
            <section>
              <MediaList 
                items={mediaItems}
                selectedId={selectedMediaId}
                onSelect={setSelectedMediaId}
              />
            </section>
          )}

          {/* Analyzing Animation */}
          {selectedMedia?.status === "analyzing" && (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-cyan-400 animate-pulse" />
                </div>
              </div>
              <p className="text-cyan-400 animate-pulse">AI 正在分析中...</p>
              <div className="flex gap-2">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
              </div>
            </div>
          )}

          {/* Results Section */}
          {selectedMedia?.status === "completed" && (
            <div className="max-w-3xl mx-auto space-y-8">
              {/* Mind Map */}
              <section>
                <MindMap data={mockMindMapData} />
              </section>

              {/* Summary */}
              <section>
                <SummaryPanel data={mockSummaryData} />
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative mt-16 border-t border-cyan-500/20 bg-black/30 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-6 text-center">
          <p className="text-cyan-400/60 text-sm">
            Powered by AI Technology • Author CHH © 2026
          </p>
        </div>
      </footer>

      {/* Easter Egg Dialog */}
      <EasterEggDialog open={showEasterEgg} onOpenChange={setShowEasterEgg} />
      
      {/* AI Config Dialog */}
      <AIConfigDialog 
        open={showAIConfig} 
        onOpenChange={setShowAIConfig} 
        config={aiConfig}
        onSave={handleSaveAIConfig} 
      />
    </div>
  );
}

export default App;