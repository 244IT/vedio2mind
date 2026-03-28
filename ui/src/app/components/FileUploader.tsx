import { useState } from "react";
import { Upload, LinkIcon, Sparkles, Plus, X } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  onUrlSubmit: (url: string) => void;
  onBatchFilesSelect: (files: File[]) => void;
  onBatchUrlsSubmit: (urls: string[]) => void;
}

export function FileUploader({ 
  onFileSelect, 
  onUrlSubmit,
  onBatchFilesSelect,
  onBatchUrlsSubmit
}: FileUploaderProps) {
  const [urls, setUrls] = useState<string[]>([""]);
  const [isDragging, setIsDragging] = useState(false);

  const addUrlInput = () => {
    setUrls([...urls, ""]);
  };

  const removeUrlInput = (index: number) => {
    if (urls.length > 1) {
      setUrls(urls.filter((_, i) => i !== index));
    }
  };

  const updateUrl = (index: number, value: string) => {
    const newUrls = [...urls];
    newUrls[index] = value;
    setUrls(newUrls);
  };

  const handleAnalyze = () => {
    const validUrls = urls.filter(url => url.trim() !== "");
    if (validUrls.length === 0) return;

    if (validUrls.length === 1) {
      onUrlSubmit(validUrls[0]);
    } else {
      onBatchUrlsSubmit(validUrls);
    }
    
    // Reset to single empty input
    setUrls([""]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      if (fileArray.length === 1) {
        onFileSelect(fileArray[0]);
      } else {
        onBatchFilesSelect(fileArray);
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      if (fileArray.length === 1) {
        onFileSelect(fileArray[0]);
      } else {
        onBatchFilesSelect(fileArray);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Tabs defaultValue="url" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-black/40 border border-cyan-500/30">
          <TabsTrigger 
            value="url"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:border data-[state=active]:border-cyan-500/50"
          >
            <LinkIcon className="w-4 h-4 mr-2" />
            在线地址
          </TabsTrigger>
          <TabsTrigger 
            value="upload"
            className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-cyan-500/20 data-[state=active]:to-purple-500/20 data-[state=active]:border data-[state=active]:border-cyan-500/50"
          >
            <Upload className="w-4 h-4 mr-2" />
            上传文件
          </TabsTrigger>
        </TabsList>

        <TabsContent value="url" className="mt-6">
          <div className="space-y-3">
            {/* URL输入框列表 */}
            {urls.map((url, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Input
                    type="url"
                    placeholder={`输入音视频URL地址 ${urls.length > 1 ? `#${index + 1}` : ''}...`}
                    value={url}
                    onChange={(e) => updateUrl(index, e.target.value)}
                    className="bg-black/40 border-cyan-500/30 text-cyan-100 placeholder:text-cyan-400/40 focus:border-cyan-400 focus:ring-cyan-400/50"
                    onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
                  />
                </div>
                
                {/* 第一行右侧显示加号，其他行显示删除按钮 */}
                {index === 0 ? (
                  <Button
                    onClick={addUrlInput}
                    className="flex-shrink-0 h-9 w-9 p-0 bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white border-0 shadow-[0_0_10px_rgba(34,211,238,0.5)]"
                    title="添加更多URL"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={() => removeUrlInput(index)}
                    className="flex-shrink-0 h-9 w-9 p-0 bg-red-500/80 hover:bg-red-500 text-white border-0 shadow-[0_0_10px_rgba(239,68,68,0.3)]"
                    title="删除此URL"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
            
            {/* 分析按钮 */}
            <Button
              onClick={handleAnalyze}
              disabled={urls.every(url => url.trim() === "")}
              className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-400 hover:to-purple-400 text-white border-0 shadow-[0_0_15px_rgba(34,211,238,0.5)] disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              开始分析 {urls.filter(u => u.trim()).length > 0 && `(${urls.filter(u => u.trim()).length}个)`}
            </Button>
            
            <p className="text-xs text-purple-400/50 text-center pt-2">
              支持 YouTube, 直接视频链接等
            </p>
          </div>
        </TabsContent>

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
              multiple
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Upload className="w-16 h-16 mx-auto mb-4 text-cyan-400" />
            <p className="text-cyan-100 mb-2">拖放音视频文件到此处</p>
            <p className="text-sm text-cyan-400/60 mb-4">或点击选择文件（支持多选）</p>
            <p className="text-xs text-purple-400/50">支持 MP4, MP3, WAV, MOV 等格式</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}