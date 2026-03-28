import {Sparkles, Clock, Tag, FileText} from "lucide-react"
import {Card} from "./ui/card"

interface SummaryData {
  title: string
  duration: string
  tags: string[]
  summary: string
  keyPoints: string[]
}

interface SummaryPanelProps {
  data: SummaryData
}

export function SummaryPanel({data}: SummaryPanelProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-6 h-6 text-cyan-400" />
        <h2 className="text-2xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">
          AI 智能总结
        </h2>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="p-4 bg-black/40 border-cyan-500/30 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/20 rounded-lg border border-cyan-500/30">
              <FileText className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <p className="text-xs text-cyan-400/60">标题</p>
              <p className="text-cyan-100">{data.title}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-black/40 border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.15)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
              <Clock className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-xs text-purple-400/60">时长</p>
              <p className="text-purple-100">{data.duration}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-black/40 border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.15)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-pink-500/20 rounded-lg border border-pink-500/30">
              <Tag className="w-5 h-5 text-pink-400" />
            </div>
            <div>
              <p className="text-xs text-pink-400/60">标签</p>
              <div className="flex gap-1 flex-wrap">
                {data.tags.slice(0, 2).map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs text-pink-100 bg-pink-500/20 px-2 py-0.5 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Summary */}
      <Card className="p-6 bg-gradient-to-br from-cyan-950/40 to-purple-950/40 border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
        <h3 className="text-lg mb-3 text-cyan-300 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-purple-400 rounded"></div>
          内容摘要
        </h3>
        <p className="text-cyan-100/80 leading-relaxed">{data.summary}</p>
      </Card>

      {/* Key Points */}
      <Card className="p-6 bg-gradient-to-br from-purple-950/40 to-pink-950/40 border-purple-500/30 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
        <h3 className="text-lg mb-4 text-purple-300 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-purple-400 to-pink-400 rounded"></div>
          关键要点
        </h3>
        <ul className="space-y-3">
          {data.keyPoints.map((point, index) => (
            <li key={index} className="flex items-start gap-3 group">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-purple-500/30 to-pink-500/30 border border-purple-400/30 flex items-center justify-center mt-0.5 group-hover:scale-110 transition-transform">
                <span className="text-xs text-purple-300">{index + 1}</span>
              </div>
              <span className="text-purple-100/80 leading-relaxed">
                {point}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
