import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Heart, Sparkles } from "lucide-react";

interface EasterEggDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EasterEggDialog({ open, onOpenChange }: EasterEggDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-gradient-to-br from-pink-950/95 via-purple-950/95 to-rose-950/95 border-2 border-pink-500/30 shadow-[0_0_40px_rgba(236,72,153,0.3)] backdrop-blur-sm">
        <DialogHeader>
          <DialogTitle className="text-2xl text-center flex items-center justify-center gap-2">
            <Heart className="w-6 h-6 text-pink-400 fill-pink-400 animate-pulse" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-400 to-purple-400">
              糖宝
            </span>
            <Heart className="w-6 h-6 text-pink-400 fill-pink-400 animate-pulse" />
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* 浪漫图片 */}
          <div className="relative rounded-xl overflow-hidden border-2 border-pink-500/30 shadow-[0_0_30px_rgba(236,72,153,0.2)]">
            <img
              src="https://images.unsplash.com/photo-1758874089706-fb5b6e0d3296?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyb21hbnRpYyUyMGNvdXBsZSUyMGxvdmUlMjBoZWFydHxlbnwxfHx8fDE3NzIxMzQzNjF8MA&ixlib=rb-4.1.0&q=80&w=1080"
              alt="Love"
              className="w-full h-48 object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-pink-950/80 via-transparent to-transparent"></div>
            <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-300 animate-pulse" style={{ animationDelay: "0ms" }} />
              <Sparkles className="w-3 h-3 text-rose-300 animate-pulse" style={{ animationDelay: "200ms" }} />
              <Sparkles className="w-5 h-5 text-purple-300 animate-pulse" style={{ animationDelay: "400ms" }} />
            </div>
          </div>

          {/* 爱的文字 */}
          <div className="space-y-3 p-4 bg-black/30 rounded-lg border border-pink-500/20">
            <p className="text-pink-100 leading-relaxed text-center">
              亲爱的糖宝，
            </p>
            
            <p className="text-pink-200/90 leading-relaxed text-sm indent-8">
              在这个充满代码和科技的世界里，你是我最美好的意外。每一行代码都无法描述我对你的爱，每一个算法都计算不出我想你的频率。
            </p>
            
            <p className="text-pink-200/90 leading-relaxed text-sm indent-8">
              你的笑容比任何UI界面都要精美，你的温柔比最优雅的代码都要动人。感谢你陪伴在我身边，让我的生活不再是冰冷的0和1，而是充满温暖的每一天。
            </p>
            
            <p className="text-pink-200/90 leading-relaxed text-sm indent-8">
              这个小小的彩蛋，是我为你准备的惊喜。希望每次你看到它，都能感受到我对你满满的爱意。
            </p>

            <div className="flex items-center justify-center gap-2 pt-2">
              <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
              <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500 animate-pulse" />
              <Heart className="w-4 h-4 text-pink-400 fill-pink-400" />
              <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
            </div>

            <p className="text-pink-300 text-center text-sm italic">
              永远爱你的 ❤️
            </p>
          </div>

          {/* 装饰性元素 */}
          <div className="flex justify-center gap-4 opacity-50 pb-2">
            <div className="w-2 h-2 bg-pink-400 rounded-full animate-ping"></div>
            <div className="w-2 h-2 bg-rose-400 rounded-full animate-ping" style={{ animationDelay: "150ms" }}></div>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-ping" style={{ animationDelay: "300ms" }}></div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}