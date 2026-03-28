import {useState} from "react"
import {FileUploader} from "../components/FileUploader"
import {ImageProcessor} from "../components/ImageProcessor"
import {MediaPlayer} from "../components/MediaPlayer"
import {SummaryPanel} from "../components/SummaryPanel"
import {MindMap} from "../components/MindMap"
import {Zap, TrendingUp} from "lucide-react"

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
}

const mockMindMapData = {
  id: "root",
  label: "AI 未来发展",
  children: [
    {
      id: "tech",
      label: "核心技术",
      children: [
        {id: "llm", label: "大语言模型"},
        {id: "cv", label: "计算机视觉"},
        {id: "rl", label: "强化学习"},
      ],
    },
    {
      id: "applications",
      label: "应用领域",
      children: [
        {id: "medical", label: "医疗健康"},
        {id: "education", label: "智慧教育"},
        {id: "autonomous", label: "自动驾驶"},
      ],
    },
    {
      id: "challenges",
      label: "面临挑战",
      children: [
        {id: "ethics", label: "伦理问题"},
        {id: "security", label: "安全风险"},
        {id: "regulation", label: "监管框架"},
      ],
    },
  ],
}

function App() {
  const [mediaFile, setMediaFile] = useState<{
    src: string
    type: "audio" | "video"
  } | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showResults, setShowResults] = useState(false)

  const handleFileSelect = (file: File) => {
    const url = URL.createObjectURL(file)
    const type = file.type.startsWith("video/") ? "video" : "audio"
    setMediaFile({src: url, type})
    simulateAnalysis()
  }

  const handleUrlSubmit = (url: string) => {
    // Determine type based on URL extension or assume video
    const type = url.match(/\.(mp3|wav|ogg|m4a)$/i) ? "audio" : "video"
    setMediaFile({src: url, type})
    simulateAnalysis()
  }

  const simulateAnalysis = () => {
    setIsAnalyzing(true)
    setShowResults(false)
    setTimeout(() => {
      setIsAnalyzing(false)
      setShowResults(true)
    }, 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
      {/* Cyberpunk Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{animationDelay: "1s"}}
        ></div>
      </div>

      {/* Header */}
      <header className="relative border-b border-cyan-500/20 bg-black/30 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-cyan-500 to-purple-500 rounded-lg shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400">
                  VedioToMind 分析器
                </h1>
                <p className="text-sm text-cyan-400/60">
                  AI-Powered Media Analysis Platform
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 rounded-lg">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-cyan-300">在线分析中</span>
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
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
            />
          </section>

          <section>
            <ImageProcessor />
          </section>

          {/* Analyzing Animation */}
          {isAnalyzing && (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap className="w-8 h-8 text-cyan-400 animate-pulse" />
                </div>
              </div>
              <p className="text-cyan-400 animate-pulse">AI 正在分析中...</p>
              <div className="flex gap-2">
                <div
                  className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"
                  style={{animationDelay: "0ms"}}
                ></div>
                <div
                  className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
                  style={{animationDelay: "150ms"}}
                ></div>
                <div
                  className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
                  style={{animationDelay: "300ms"}}
                ></div>
              </div>
            </div>
          )}

          {/* Media Player */}
          {mediaFile && !isAnalyzing && (
            <section>
              <MediaPlayer src={mediaFile.src} type={mediaFile.type} />
            </section>
          )}

          {/* Results Section */}
          {showResults && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Summary */}
              <section>
                <SummaryPanel data={mockSummaryData} />
              </section>

              {/* Mind Map */}
              <section>
                <MindMap data={mockMindMapData} />
              </section>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative mt-16 border-t border-cyan-500/20 bg-black/30 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-6 text-center">
          <p className="text-cyan-400/60 text-sm">
            Powered by AI Technology • CyberMind © 2026
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
