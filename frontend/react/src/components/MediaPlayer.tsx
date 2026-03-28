import {useEffect, useRef} from "react"

interface MediaPlayerProps {
  src: string
  type: "audio" | "video"
}

export function MediaPlayer({src, type}: MediaPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    // Auto-play when source changes
    if (type === "video" && videoRef.current) {
      videoRef.current.load()
    } else if (type === "audio" && audioRef.current) {
      audioRef.current.load()
    }
  }, [src, type])

  return (
    <div className="w-full rounded-lg overflow-hidden border-2 border-cyan-500/30 bg-black/40 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
      {type === "video" ? (
        <video
          ref={videoRef}
          controls
          className="w-full max-h-[500px] object-contain bg-black"
          src={src}
        >
          您的浏览器不支持视频播放
        </video>
      ) : (
        <div className="p-8 bg-gradient-to-br from-purple-900/30 to-cyan-900/30">
          <audio ref={audioRef} controls className="w-full" src={src}>
            您的浏览器不支持音频播放
          </audio>
          <div className="mt-6 text-center">
            <div className="inline-block p-6 bg-black/40 rounded-lg border border-cyan-500/30">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <div
                  className="w-2 h-8 bg-cyan-400 rounded-full animate-pulse"
                  style={{animationDelay: "0ms"}}
                ></div>
                <div
                  className="w-2 h-12 bg-purple-400 rounded-full animate-pulse"
                  style={{animationDelay: "150ms"}}
                ></div>
                <div
                  className="w-2 h-6 bg-cyan-400 rounded-full animate-pulse"
                  style={{animationDelay: "300ms"}}
                ></div>
                <div
                  className="w-2 h-10 bg-purple-400 rounded-full animate-pulse"
                  style={{animationDelay: "450ms"}}
                ></div>
                <div
                  className="w-2 h-14 bg-cyan-400 rounded-full animate-pulse"
                  style={{animationDelay: "600ms"}}
                ></div>
                <div
                  className="w-2 h-8 bg-purple-400 rounded-full animate-pulse"
                  style={{animationDelay: "750ms"}}
                ></div>
                <div
                  className="w-2 h-11 bg-cyan-400 rounded-full animate-pulse"
                  style={{animationDelay: "900ms"}}
                ></div>
              </div>
              <p className="text-cyan-400/60 text-sm">音频播放中...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
