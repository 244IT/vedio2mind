import {useState} from "react"
import {Button} from "./ui/button"
import {Input} from "./ui/input"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card"
import {processImage, type ImageProcessResult} from "../api/image"
import {
  Loader2,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
} from "lucide-react"

export function ImageProcessor() {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ImageProcessResult | null>(null)

  const validateUrl = (urlString: string) => {
    try {
      new URL(urlString)
      return true
    } catch {
      return false
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!url) {
      setError("请输入图片地址")
      return
    }

    if (!validateUrl(url)) {
      setError("请输入有效的 URL 地址 (以 http:// 或 https:// 开头)")
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await processImage({url})
      setResult(response)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "请求失败，请检查网络或后端服务"
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto mt-8 border-cyan-500/20 bg-slate-900/50 backdrop-blur">
      <CardHeader>
        <div className="flex items-center gap-2">
          <ImageIcon className="w-6 h-6 text-cyan-400" />
          <CardTitle className="text-xl text-cyan-50">图片智能分析</CardTitle>
        </div>
        <CardDescription className="text-slate-400">
          输入图片 URL，AI 将为您分析图片内容
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="请输入图片 URL (例如: https://example.com/image.jpg)"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                setError(null)
              }}
              className="bg-slate-800/50 border-slate-700 text-slate-100 placeholder:text-slate-500 focus-visible:ring-cyan-500"
              disabled={loading}
            />
            <Button
              type="submit"
              disabled={loading}
              className="bg-cyan-600 hover:bg-cyan-500 text-white min-w-[100px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  分析中
                </>
              ) : (
                "开始分析"
              )}
            </Button>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-500/10 border border-red-500/20 flex items-center gap-2 text-red-400 text-sm">
              <AlertCircle className="w-4 h-4" />
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span>{result.message}</span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h3 className="text-sm font-medium text-slate-300">
                    图片预览
                  </h3>
                  <div className="aspect-video rounded-lg overflow-hidden bg-slate-800 border border-slate-700 relative">
                    <img
                      src={result.data.image_info.url}
                      alt="Preview"
                      className="object-contain w-full h-full"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src =
                          "https://placehold.co/600x400?text=Image+Load+Error"
                      }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-slate-400">
                    <div className="bg-slate-800 p-2 rounded text-center">
                      宽: {result.data.image_info.width}px
                    </div>
                    <div className="bg-slate-800 p-2 rounded text-center">
                      高: {result.data.image_info.height}px
                    </div>
                    <div className="bg-slate-800 p-2 rounded text-center">
                      格式: {result.data.image_info.format}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-slate-300">
                      AI 分析结果
                    </h3>
                    <p className="text-sm text-slate-300 bg-slate-800/50 p-3 rounded-md border border-slate-700 leading-relaxed">
                      {result.data.analysis}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-slate-300">标签</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.data.tags.map((tag, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs border border-cyan-500/20"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
