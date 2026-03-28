import {Upload, Link as LinkIcon} from "lucide-react"
import {Button} from "./ui/button"
import {Input} from "./ui/input"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "./ui/tabs"
import {useState} from "react"

interface FileUploaderProps {
  onFileSelect: (file: File) => void
  onUrlSubmit: (url: string) => void
}

export function FileUploader({onFileSelect, onUrlSubmit}: FileUploaderProps) {
  const [url, setUrl] = useState("")
  const [isDragging, setIsDragging] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onFileSelect(file)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) {
      onFileSelect(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleUrlSubmit = () => {
    if (url.trim()) {
      onUrlSubmit(url)
    }
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-black/40 border border-cyan-500/30">
          <TabsTrigger
            value="upload"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:border data-[state=active]:border-cyan-500/50"
          >
            <Upload className="w-4 h-4 mr-2" />
            上传文件
          </TabsTrigger>
          <TabsTrigger
            value="url"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:border data-[state=active]:border-cyan-500/50"
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            在线地址
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-6">
          <div
            className={`relative border-2 border-dashed rounded-lg p-12 text-center transition-all ${
              isDragging
                ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                : "border-cyan-500/30 bg-black/20 hover:border-cyan-400/50 hover:bg-cyan-500/5"
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <input
              type="file"
              accept="audio/*,video/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="w-16 h-16 mx-auto mb-4 text-cyan-400" />
            <p className="text-cyan-100 mb-2">拖放音视频文件到此处</p>
            <p className="text-sm text-cyan-400/60 mb-4">或点击选择文件</p>
            <p className="text-xs text-purple-400/50">
              支持 MP4, MP3, WAV, MOV 等格式
            </p>
          </div>
        </TabsContent>

        <TabsContent value="url" className="mt-6">
          <div className="space-y-4">
            <div className="relative">
              <Input
                type="url"
                placeholder="输入音视频URL地址..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="bg-black/40 border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/40 focus:border-cyan-400 focus:ring-cyan-400/50 pr-24"
                onKeyDown={(e) => e.key === "Enter" && handleUrlSubmit()}
              />
              <Button
                onClick={handleUrlSubmit}
                className="absolute right-1 top-1 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white border-0 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
              >
                分析
              </Button>
            </div>
            <p className="text-xs text-purple-400/50 text-center">
              支持 YouTube, 直接视频链接等
            </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
