import { Button } from '@/components/custom/button';
import { Slider } from '@/components/ui/slider';
import { Play, Pause, SkipBack, Video, VideoOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface HistoryPlayerProps {
    isPlaying: boolean;
    onPlayPause: () => void;
    progress: number;
    maxProgress: number;
    onSeek: (value: number) => void;
    speed: number;
    onSpeedChange: (speed: number) => void;
    currentTime?: string | Date;
    followCamera: boolean;
    onToggleFollow: () => void;
}

export function HistoryPlayer({
    isPlaying,
    onPlayPause,
    progress,
    maxProgress,
    onSeek,
    speed,
    onSpeedChange,
    currentTime,
    followCamera,
    onToggleFollow
}: HistoryPlayerProps) {
    return (
        <div className="absolute z-[1002] bottom-8 left-1/2 -translate-x-1/2 w-[95%] max-w-xl bg-background/95 backdrop-blur-sm rounded-lg border shadow-lg p-3 flex flex-col gap-2">
            {/* Top Row: Time | Slider | Percentage */}
            <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-medium min-w-[60px]">
                    {currentTime ? format(new Date(currentTime), 'HH:mm:ss') : '--:--:--'}
                </span>

                <Slider
                    value={[progress]}
                    max={maxProgress}
                    step={1}
                    onValueChange={(val: number[]) => onSeek(val[0])}
                    className="cursor-pointer flex-1"
                />

                <span className="text-xs text-muted-foreground w-[35px] text-right">
                    {Math.round((progress / maxProgress) * 100)}%
                </span>
            </div>

            {/* Bottom Row: Controls */}
            <div className="flex items-center justify-between">

                {/* Left: Playback Controls */}
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-muted"
                        onClick={() => onSeek(0)}
                        title="Reiniciar"
                    >
                        <SkipBack className="h-4 w-4" />
                    </Button>

                    <Button
                        size="icon"
                        className={cn(
                            "h-8 w-8 rounded-full shadow-sm transition-all",
                            isPlaying ? "bg-red-500 hover:bg-red-600 border-red-600" : "bg-primary hover:bg-primary/90"
                        )}
                        onClick={onPlayPause}
                    >
                        {isPlaying ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 fill-current ml-0.5" />}
                    </Button>
                </div>

                {/* Right: Speed & Tools */}
                <div className="flex items-center gap-3">
                    {/* Speed Control */}
                    <div className="flex items-center bg-muted/50 rounded-md p-0.5">
                        {[1, 5, 10, 20].map((s) => (
                            <button
                                key={s}
                                onClick={() => onSpeedChange(s)}
                                className={cn(
                                    "px-2 py-1 text-[10px] font-medium rounded-sm transition-all",
                                    speed === s
                                        ? "bg-background text-primary shadow-sm"
                                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                                )}
                            >
                                {s}x
                            </button>
                        ))}
                    </div>

                    <div className="h-4 w-px bg-border" />

                    {/* Camera Toggle */}
                    <Button
                        variant={followCamera ? "secondary" : "ghost"}
                        size="sm"
                        className={cn(
                            "h-7 px-2 text-xs gap-1.5",
                            followCamera && "bg-primary/10 text-primary hover:bg-primary/20"
                        )}
                        onClick={onToggleFollow}
                        title={followCamera ? "Desactivar seguimiento" : "Activar seguimiento"}
                    >
                        {followCamera ? <Video className="h-3.5 w-3.5" /> : <VideoOff className="h-3.5 w-3.5" />}
                        <span className="hidden sm:inline">{followCamera ? "Auto" : "Manual"}</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
