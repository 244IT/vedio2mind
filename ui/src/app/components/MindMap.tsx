import { useState } from "react";
import { Brain, ZoomIn, ZoomOut, Download, Maximize2 } from "lucide-react";
import { Button } from "./ui/button";

interface MindMapNode {
  id: string;
  label: string;
  children?: MindMapNode[];
}

interface MindMapProps {
  data: MindMapNode;
}

export function MindMap({ data }: MindMapProps) {
  const [scale, setScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Mock mind map image URL (在实际项目中，这里应该是 AI 生成的思维导图图片)
  const mindMapImageUrl = "https://images.unsplash.com/photo-1626234736261-f50c9ff94bef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtaW5kJTIwbWFwJTIwZGlhZ3JhbSUyMGNvbG9yZnVsfGVufDF8fHx8MTc3MjM2MTI1NXww&ixlib=rb-4.1.0&q=80&w=1080";

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleReset = () => {
    setScale(1);
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(mindMapImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `思维导图_${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('下载失败:', error);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-purple-400" />
          <h2 className="text-2xl text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
            思维导图
          </h2>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-black/40 border border-purple-500/30 rounded-lg p-1">
            <Button
              onClick={handleZoomOut}
              className="p-2 bg-transparent hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 transition-all"
              title="缩小"
              disabled={scale <= 0.5}
            >
              <ZoomOut className="w-4 h-4" />
            </Button>
            
            <button
              onClick={handleReset}
              className="px-3 py-2 text-xs text-purple-300 hover:text-purple-200 font-mono transition-all"
              title="重置"
            >
              {Math.round(scale * 100)}%
            </button>
            
            <Button
              onClick={handleZoomIn}
              className="p-2 bg-transparent hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 transition-all"
              title="放大"
              disabled={scale >= 3}
            >
              <ZoomIn className="w-4 h-4" />
            </Button>
          </div>

          <Button
            onClick={toggleFullscreen}
            className="p-2 bg-black/40 hover:bg-purple-500/20 text-purple-300 hover:text-purple-200 border border-purple-500/30 transition-all"
            title="全屏查看"
          >
            <Maximize2 className="w-4 h-4" />
          </Button>

          <Button
            onClick={handleDownload}
            className="px-4 py-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/40 hover:to-pink-500/40 text-purple-200 border border-purple-500/30 hover:border-purple-400/50 transition-all shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)]"
          >
            <Download className="w-4 h-4 mr-2" />
            下载
          </Button>
        </div>
      </div>

      {/* Image Container */}
      <div 
        className={`
          relative rounded-lg border-2 border-purple-500/30 bg-black/40 
          shadow-[0_0_30px_rgba(168,85,247,0.2)] overflow-hidden
          ${isFullscreen ? 'fixed inset-4 z-50' : 'w-full h-[600px]'}
        `}
      >
        {/* Close button for fullscreen */}
        {isFullscreen && (
          <button
            onClick={toggleFullscreen}
            className="absolute top-4 right-4 z-10 p-2 bg-black/80 hover:bg-black text-white rounded-lg border border-purple-500/30 hover:border-purple-400 transition-all"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Scrollable container */}
        <div className="w-full h-full overflow-auto flex items-center justify-center p-8 bg-gradient-to-br from-slate-950 via-purple-950/20 to-slate-950">
          <div
            className="transition-transform duration-300 ease-out"
            style={{ transform: `scale(${scale})` }}
          >
            <img
              src={mindMapImageUrl}
              alt="AI 生成的思维导图"
              className="max-w-full h-auto rounded-lg shadow-[0_0_40px_rgba(168,85,247,0.4)]"
              draggable={false}
            />
          </div>
        </div>

        {/* Scale indicator overlay */}
        {scale !== 1 && (
          <div className="absolute bottom-4 left-4 px-3 py-1 bg-black/80 border border-purple-500/30 rounded-lg text-purple-300 text-xs font-mono">
            {Math.round(scale * 100)}%
          </div>
        )}
      </div>

      {/* Info hint */}
      <div className="flex items-center gap-2 text-xs text-purple-400/60">
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
        <span>提示：使用缩放按钮调整查看比例，点击全屏按钮进入沉浸式查看模式</span>
      </div>
    </div>
  );
}
