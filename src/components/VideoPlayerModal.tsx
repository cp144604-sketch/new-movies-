import React, { useEffect, useRef, useState } from 'react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { MediaItem, UserPreferences } from '../types/movie';

interface VideoPlayerModalProps {
  item: MediaItem;
  initialTimeSeconds?: number;
  episodeNumber?: number;
  isTrailer?: boolean;
  preferences: UserPreferences;
  onClose: (watchedSeconds: number, durationSeconds: number, episodeNumber?: number) => void;
}

function formatTimecode(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  item,
  initialTimeSeconds = 0,
  episodeNumber,
  isTrailer = false,
  preferences,
  onClose,
}) => {
  const activeEpisode = episodeNumber
    ? item.episodes?.find((ep) => ep.number === episodeNumber)
    : undefined;

  const totalDuration = isTrailer
    ? 145
    : activeEpisode?.durationSeconds || item.durationSeconds;

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(
    Math.min(initialTimeSeconds, Math.max(0, totalDuration - 10))
  );
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<UserPreferences['quality']>(preferences.quality);
  const [subtitleMode, setSubtitleMode] = useState<UserPreferences['subtitleLang']>(
    preferences.subtitleLang
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentEpisodeNum, setCurrentEpisodeNum] = useState<number | undefined>(
    episodeNumber
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  // Load backdrop image for smooth Ken Burns canvas rendering
  useEffect(() => {
    const src = item.backdropUrl || item.posterUrl;
    if (!src) {
      imageRef.current = null;
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => {
      imageRef.current = img;
    };
  }, [item.backdropUrl, item.posterUrl]);

  // Playback clock
  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= totalDuration) {
          setIsPlaying(false);
          return totalDuration;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, totalDuration]);

  // Animated cinema stream frame renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let frame = 0;

    const particles = Array.from({ length: 36 }, (_, idx) => ({
      x: (idx * 73) % 1280,
      y: (idx * 137) % 720,
      vx: ((idx % 5) - 2) * 0.18 + 0.12,
      vy: -0.25 - (idx % 4) * 0.12,
      r: 1.2 + (idx % 3) * 0.9,
      alpha: 0.2 + (idx % 5) * 0.12,
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      if (isPlaying) {
        frame += 1;
      }

      ctx.fillStyle = '#07090D';
      ctx.fillRect(0, 0, w, h);

      // Draw backdrop with subtle cinematic camera motion
      const img = imageRef.current;
      if (img && img.complete && img.naturalWidth > 0) {
        const zoom = 1.06 + Math.sin(frame * 0.004) * 0.04;
        const panX = Math.sin(frame * 0.0025) * 24;
        const panY = Math.cos(frame * 0.002) * 14;

        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = w / h;
        let drawW = w * zoom;
        let drawH = h * zoom;
        if (imgAspect > canvasAspect) {
          drawH = h * zoom;
          drawW = drawH * imgAspect;
        } else {
          drawW = w * zoom;
          drawH = drawW / imgAspect;
        }
        ctx.save();
        ctx.globalAlpha = 0.85;
        ctx.drawImage(
          img,
          (w - drawW) / 2 + panX,
          (h - drawH) / 2 + panY,
          drawW,
          drawH
        );
        ctx.restore();
      } else {
        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, item.posterTheme.bgFrom);
        grad.addColorStop(0.55, item.posterTheme.bgVia);
        grad.addColorStop(1, '#07090D');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      // Vignette scrim
      const vignette = ctx.createRadialGradient(
        w / 2,
        h / 2,
        h * 0.2,
        w / 2,
        h / 2,
        w * 0.72
      );
      vignette.addColorStop(0, 'rgba(0,0,0,0.08)');
      vignette.addColorStop(1, 'rgba(7,9,13,0.78)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // Floating cinema embers / film dust
      particles.forEach((p) => {
        if (isPlaying) {
          p.x = (p.x + p.vx + w) % w;
          p.y = (p.y + p.vy + h) % h;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 185, 50, ${p.alpha})`;
        ctx.fill();
      });

      // Letterbox cinema bars
      ctx.fillStyle = '#050608';
      ctx.fillRect(0, 0, w, 34);
      ctx.fillRect(0, h - 34, w, 34);

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [isPlaying, item.posterTheme]);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const subtitleLines: Record<Exclude<UserPreferences['subtitleLang'], 'Off'>, string[]> = {
    English: [
      item.synopsis.split(',')[0] + '.',
      `"${item.posterTheme.tagline}" — ${item.title} (${item.year})`,
      `Directed by ${item.director} · Streaming in ${quality}`,
    ],
    Gujarati: [
      `${item.title} — ${item.year} ની ખાસ સિનેમા રજૂઆત`,
      `દિગ્દર્શક: ${item.director} · ${quality} ક્વોલિટીમાં જુઓ`,
      `નવી મૂવીઝ પર તમારું સ્વાગત છે`,
    ],
    Hindi: [
      `${item.title} — ${item.year} की विशेष सिनेमा प्रस्तुति`,
      `निर्देशक: ${item.director} · ${quality} में स्ट्रीमिंग`,
      `New Movies पर आपका स्वागत है`,
    ],
  };

  const activeSubLine =
    subtitleMode === 'Off'
      ? ''
      : subtitleLines[subtitleMode][
          Math.floor(currentTime / 6) % subtitleLines[subtitleMode].length
        ];

  const cycleSubtitle = () => {
    const order: UserPreferences['subtitleLang'][] = [
      'English',
      'Gujarati',
      'Hindi',
      'Off',
    ];
    const next = order[(order.indexOf(subtitleMode) + 1) % order.length];
    setSubtitleMode(next);
  };

  const cycleQuality = () => {
    const order: UserPreferences['quality'][] = ['4K UHD', '1080p', '720p'];
    const next = order[(order.indexOf(quality) + 1) % order.length];
    setQuality(next);
  };

  const handleClose = () => {
    onClose(currentTime, totalDuration, currentEpisodeNum);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${item.title}`}
      className="fixed inset-0 z-50 bg-[#050608] flex flex-col justify-between select-none"
    >
      {/* Top Player Bar */}
      <div className="relative z-20 flex items-center justify-between px-4 sm:px-8 py-4 bg-gradient-to-b from-black/85 to-transparent">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#F5B932]">
            {isTrailer
              ? 'Official Trailer'
              : activeEpisode
                ? `Episode ${activeEpisode.number} · ${activeEpisode.title}`
                : 'Now Playing'}
          </p>
          <h2 className="font-display text-base sm:text-xl font-bold text-white truncate">
            {item.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close video player"
          className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Cinema Canvas Viewport or Uploaded Video */}
      {item.videoUrl && !isTrailer ? (
        <div className="relative flex-1 flex items-center justify-center bg-black px-4 pb-6">
          <video
            src={item.videoUrl}
            controls
            autoPlay
            playsInline
            onEnded={() => setIsPlaying(false)}
            className="w-full h-full max-h-[82vh] rounded-xl bg-black object-contain"
          />
        </div>
      ) : (
        <>
          <div
            onClick={() => setIsPlaying((p) => !p)}
            className="relative flex-1 flex items-center justify-center overflow-hidden cursor-pointer"
          >
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="w-full h-full max-h-[75vh] object-contain"
            />

            {/* Center Play/Pause Overlay Indicator when paused */}
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                <div className="w-20 h-20 rounded-full bg-[#F5B932] text-[#0B0D12] flex items-center justify-center shadow-2xl">
                  <Play className="w-9 h-9 fill-current ml-1" />
                </div>
              </div>
            )}

            {/* Live Subtitle Bar */}
            {subtitleMode !== 'Off' && activeSubLine && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-lg bg-black/75 text-white text-xs sm:text-sm font-medium text-center max-w-xl pointer-events-none">
                {activeSubLine}
              </div>
            )}
          </div>

          {/* Bottom Controls & Episode Switcher */}
          <div className="relative z-20 px-4 sm:px-8 pb-5 pt-3 bg-gradient-to-t from-black via-black/85 to-transparent space-y-3">
            {/* Timeline Scrubber */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-white/80 tabular-nums w-14">
                {formatTimecode(currentTime)}
              </span>
              <input
                type="range"
                aria-label="Seek video timeline"
                min={0}
                max={totalDuration}
                value={currentTime}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                className="flex-1 h-1.5 accent-[#F5B932] cursor-pointer"
              />
              <span className="text-xs text-white/60 tabular-nums w-14 text-right">
                {formatTimecode(totalDuration)}
              </span>
            </div>

            {/* Action Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  className="w-11 h-11 rounded-xl bg-[#F5B932] hover:bg-[#F7C654] text-[#0B0D12] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5 fill-current" />
                  ) : (
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentTime((t) => Math.max(0, t - 10))}
                  aria-label="Rewind 10 seconds"
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/18 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setCurrentTime((t) => Math.min(totalDuration, t + 10))
                  }
                  aria-label="Forward 10 seconds"
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/18 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                  className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/18 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4 text-red-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2">
                {item.episodes && item.episodes.length > 0 && !isTrailer && (
                  <div className="hidden sm:flex items-center gap-1.5 mr-2">
                    {item.episodes.map((ep) => (
                      <button
                        key={ep.number}
                        type="button"
                        onClick={() => {
                          setCurrentEpisodeNum(ep.number);
                          setCurrentTime(0);
                          setIsPlaying(true);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          currentEpisodeNum === ep.number
                            ? 'bg-[#F5B932] text-[#0B0D12]'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        Ep {ep.number}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={cycleSubtitle}
                  className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Subtitles className="w-4 h-4 text-[#F5B932]" />
                  <span>Sub: {subtitleMode}</span>
                </button>

                <button
                  type="button"
                  onClick={cycleQuality}
                  className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/18 text-white text-xs font-semibold transition-colors cursor-pointer tabular-nums"
                >
                  {quality}
                </button>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/18 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
