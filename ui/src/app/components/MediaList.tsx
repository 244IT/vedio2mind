import { Play, FileAudio, FileVideo, CheckCircle2, Loader2, AlertCircle } from "lucide-react";
import { cn } from "./ui/utils";

export interface MediaItem {
  id: string;
  name: string;
  src: string;
  type: "audio" | "video";
  status: "pending" | "analyzing" | "completed" | "error";
  progress: number;
  timestamp: number;
}

interface MediaListProps {
  items: MediaItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function MediaList({ items, selectedId, onSelect }: MediaListProps) {
  if (items.length === 0) {
    return null;
  }

  return (
    <div className="w-full max-w-3xl mx-auto mb-8">
      <div className="bg-black/40 backdrop-blur-sm border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_30px_rgba(34,211,238,0.15)]">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-6 bg-gradient-to-b from-cyan-400 to-purple-400 rounded-full"></div>
          <h2 className="text-lg font-semibold text-cyan-100">
            媒体列表 <span className="text-cyan-400/60 text-sm ml-2">({items.length})</span>
          </h2>
        </div>

        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={cn(
                "group relative p-4 rounded-lg border cursor-pointer transition-all",
                "hover:border-cyan-400/50 hover:shadow-[0_0_15px_rgba(34,211,238,0.2)]",
                selectedId === item.id
                  ? "bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-cyan-400/50 shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                  : "bg-black/30 border-cyan-500/20"
              )}
            >
              <div className="flex items-start gap-3">
                {/* 图标 */}
                <div className={cn(
                  "mt-1 p-2 rounded-lg",
                  selectedId === item.id
                    ? "bg-gradient-to-br from-cyan-500/30 to-purple-500/30"
                    : "bg-cyan-500/10 group-hover:bg-cyan-500/20"
                )}>
                  {item.type === "video" ? (
                    <FileVideo className="w-5 h-5 text-cyan-400" />
                  ) : (
                    <FileAudio className="w-5 h-5 text-purple-400" />
                  )}
                </div>

                {/* 内容 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-cyan-100 font-medium truncate">{item.name}</h3>
                      <p className="text-xs text-cyan-400/50 mt-1">
                        {item.type === "video" ? "视频" : "音频"} • {new Date(item.timestamp).toLocaleTimeString('zh-CN')}
                      </p>
                    </div>

                    {/* 状态图标 */}
                    <div className="flex-shrink-0">
                      {item.status === "completed" && (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      )}
                      {item.status === "analyzing" && (
                        <Loader2 className="w-5 h-5 text-cyan-400 animate-spin" />
                      )}
                      {item.status === "error" && (
                        <AlertCircle className="w-5 h-5 text-red-400" />
                      )}
                      {item.status === "pending" && (
                        <div className="w-5 h-5 rounded-full border-2 border-cyan-500/30"></div>
                      )}
                    </div>
                  </div>

                  {/* 进度条 */}
                  {(item.status === "analyzing" || item.status === "pending") && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-cyan-400/70">
                          {item.status === "analyzing" ? "分析中..." : "等待中..."}
                        </span>
                        <span className="text-cyan-400/70">{item.progress}%</span>
                      </div>
                      <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 to-purple-400 transition-all duration-500 rounded-full"
                          style={{ width: `${item.progress}%` }}
                        >
                          <div className="h-full w-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {item.status === "completed" && (
                    <div className="mt-2 flex items-center gap-2 text-xs text-green-400/70">
                      <Play className="w-3 h-3" />
                      <span>分析完成</span>
                    </div>
                  )}

                  {item.status === "error" && (
                    <div className="mt-2 text-xs text-red-400/70">
                      分析失败，请重试
                    </div>
                  )}
                </div>
              </div>

              {/* 选中指示器 */}
              {selectedId === item.id && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-12 bg-gradient-to-b from-cyan-400 to-purple-400 rounded-r-full"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}