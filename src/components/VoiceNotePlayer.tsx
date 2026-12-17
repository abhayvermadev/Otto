import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Lock, Volume2, Sparkles, RefreshCw } from 'lucide-react';
import { getApiBaseUrl } from '../services/apiConfig';
import { prefetchVoiceAudio, getCachedVoiceAudio } from '../services/audioCache';

interface VoiceNotePlayerProps {
  transcript: string;
  durationSeconds?: number;
  isNightMode: boolean;
  isLocked?: boolean;
  onUnlock?: () => void;
  voiceMessagesUsed?: number;
  voiceMessageLimit?: number;
}

// Pre-computed heights for 24 realistic waveform bars
const WAVEFORM_HEIGHTS = [
  24, 38, 55, 30, 68, 85, 45, 95, 75, 50, 80, 100,
  65, 88, 40, 72, 90, 52, 60, 42, 70, 48, 32, 20
];

export const VoiceNotePlayer: React.FC<VoiceNotePlayerProps> = ({
  transcript,
  durationSeconds = 16,
  isNightMode,
  isLocked = false,
  onUnlock,
  voiceMessagesUsed = 0,
  voiceMessageLimit = 1,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationSeconds);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const synthTimerRef = useRef<number | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (synthTimerRef.current) {
        clearInterval(synthTimerRef.current);
      }
    };
  }, []);

  // Auto-prefetch audio immediately on mount in background so clicking play is instantaneous
  useEffect(() => {
    if (!isLocked && transcript) {
      const cached = getCachedVoiceAudio(transcript);
      if (cached) {
        setAudioUrl(cached);
        if (!audioRef.current) {
          const audio = new Audio(cached);
          audioRef.current = audio;
          audio.onloadedmetadata = () => {
            if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
              setDuration(Math.round(audio.duration));
            }
          };
          audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
          audio.onended = () => {
            setIsPlaying(false);
            setCurrentTime(0);
          };
        }
      } else {
        prefetchVoiceAudio(transcript).then((src) => {
          if (src) {
            setAudioUrl(src);
            if (!audioRef.current) {
              const audio = new Audio(src);
              audioRef.current = audio;
              audio.onloadedmetadata = () => {
                if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
                  setDuration(Math.round(audio.duration));
                }
              };
              audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
              audio.onended = () => {
                setIsPlaying(false);
                setCurrentTime(0);
              };
            }
          }
        });
      }
    }
  }, [transcript, isLocked]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const fetchAudioAndPlay = async () => {
    if (isLocked) {
      onUnlock?.();
      return;
    }

    if (isPlaying) {
      // Pause
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
      }
      if (synthTimerRef.current) {
        clearInterval(synthTimerRef.current);
      }
      setIsPlaying(false);
      return;
    }

    // 1. Instant play if audio element already exists
    if (audioRef.current && audioRef.current.src) {
      try {
        await audioRef.current.play();
        setIsPlaying(true);
        return;
      } catch (e) {
        console.warn('Audio resume error, refetching:', e);
      }
    }

    // 2. Instant play if already cached in memory
    const existingSrc = audioUrl || getCachedVoiceAudio(transcript);
    if (existingSrc) {
      try {
        const audio = new Audio(existingSrc);
        audioRef.current = audio;
        audio.onloadedmetadata = () => {
          if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
            setDuration(Math.round(audio.duration));
          }
        };
        audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
        audio.onended = () => {
          setIsPlaying(false);
          setCurrentTime(0);
        };
        await audio.play();
        setIsPlaying(true);
        return;
      } catch (cachedErr) {
        console.warn('Cached audio playback error:', cachedErr);
      }
    }

    // If already prepared synth utterance
    if (synthUtteranceRef.current && window.speechSynthesis && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      startSynthProgressTimer();
      return;
    }

    setIsLoadingAudio(true);

    try {
      // Fetch with quick 3.5s timeout - if slow, immediately fallback to browser speech synthesis
      const fetchPromise = prefetchVoiceAudio(transcript);
      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 3500));

      const resultSrc = await Promise.race([fetchPromise, timeoutPromise]);

      if (resultSrc) {
        setAudioUrl(resultSrc);
        const audio = new Audio(resultSrc);
        audioRef.current = audio;
        audio.onloadedmetadata = () => {
          if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
            setDuration(Math.round(audio.duration));
          }
        };
        audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
        audio.onended = () => {
          setIsPlaying(false);
          setCurrentTime(0);
        };
        await audio.play();
        setIsPlaying(true);
      } else {
        // Instant seamless fallback to browser SpeechSynthesis (0s wait)
        playWithSpeechSynthesis();
      }
    } catch (err) {
      console.warn('Failed to load server audio, using fallback:', err);
      playWithSpeechSynthesis();
    } finally {
      setIsLoadingAudio(false);
    }
  };

  const playWithSpeechSynthesis = () => {
    if (!('speechSynthesis' in window)) {
      console.warn("Audio playback isn't supported in this browser.");
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(transcript);
    synthUtteranceRef.current = utterance;

    // Pick warm soothing voice if available
    const voices = window.speechSynthesis.getVoices();
    const soothingVoice = voices.find(
      (v) =>
        (v.name.includes('Natural') ||
          v.name.includes('Google') ||
          v.name.includes('Samantha') ||
          v.name.includes('Karen') ||
          v.name.includes('Victoria') ||
          v.name.includes('Moira') ||
          v.name.includes('Serena')) &&
        v.lang.startsWith('en')
    );
    if (soothingVoice) {
      utterance.voice = soothingVoice;
    }

    // Warm, natural conversational cadence with clear presence
    utterance.rate = 0.94;
    utterance.pitch = 0.98;
    utterance.volume = 1.0;

    // Approximate duration: ~2.4 words per second at rate 0.94
    const words = transcript.split(/\s+/).length;
    const estDuration = Math.max(10, Math.min(20, Math.round(words / 2.4)));
    setDuration(estDuration);

    utterance.onstart = () => {
      setIsPlaying(true);
      setCurrentTime(0);
      startSynthProgressTimer();
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    };

    window.speechSynthesis.speak(utterance);
  };

  const startSynthProgressTimer = () => {
    if (synthTimerRef.current) clearInterval(synthTimerRef.current);
    const startTime = Date.now();
    synthTimerRef.current = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev >= duration) {
          if (synthTimerRef.current) clearInterval(synthTimerRef.current);
          return duration;
        }
        return prev + 0.25;
      });
    }, 250);
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  // Handle seeking / scrubbing
  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLocked) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newProgress = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = newProgress * duration;
    setCurrentTime(newTime);

    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  return (
    <div
      className={`rounded-2xl p-4 transition-all duration-300 border shadow-xs ${
        isNightMode
          ? 'bg-white/10 backdrop-blur-md border-white/20 text-stone-100 shadow-[0_4px_24px_rgba(0,0,0,0.25)]'
          : 'bg-[#FAF6F0] border-[#E8DFC8] text-[#2C241B]'
      }`}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
              isNightMode ? 'bg-cyan-500/20 text-cyan-300' : 'bg-[#EBDDC8] text-[#634E34]'
            }`}
          >
            {isLocked ? <Lock className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold tracking-tight">
              Otto Voice Note
            </span>
            {isLocked ? (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Locked
              </span>
            ) : (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                  isNightMode
                    ? 'bg-cyan-500/15 text-cyan-200'
                    : 'bg-[#ECE2D2] text-[#7A644D]'
                }`}
              >
                {formatTime(duration)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Player Row */}
      {isLocked ? (
        /* Locked Presentation */
        <div className="space-y-3 py-1">
          <div className="relative overflow-hidden rounded-xl py-3 px-4 bg-black/15 border border-white/10 flex items-center gap-3">
            {/* Blurred Mock Waveform */}
            <div className="flex items-center gap-1 flex-1 opacity-25 filter blur-[1px]">
              {WAVEFORM_HEIGHTS.slice(0, 16).map((h, i) => (
                <div
                  key={i}
                  className="flex-1 bg-current rounded-full"
                  style={{ height: `${h * 0.35}px` }}
                />
              ))}
            </div>

            <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-amber-300 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30">
              <Lock className="w-3.5 h-3.5" />
              <span>Voice Cap Reached</span>
            </div>
          </div>

          <div className="text-xs text-center px-1">
            <p className="opacity-90 mb-2">
              You&apos;ve used your free audio note trial ({voiceMessagesUsed}/{voiceMessageLimit}). Otto has more voice messages waiting for you in Otto Plus!
            </p>
            <button
              type="button"
              onClick={onUnlock}
              className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold tracking-wide uppercase flex items-center justify-center gap-1.5 transition-transform active:scale-98 shadow-sm cursor-pointer ${
                isNightMode
                  ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-stone-950 hover:brightness-105'
                  : 'bg-[#2D261F] text-[#FAF8F5] hover:bg-[#3D342B]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Unlock Otto Plus & Voice Notes
            </button>
          </div>
        </div>
      ) : (
        /* Unlocked Audio Player */
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            {/* Big Play/Pause Button */}
            <button
              type="button"
              onClick={fetchAudioAndPlay}
              disabled={isLoadingAudio}
              aria-label={isPlaying ? 'Pause voice message' : 'Play voice message'}
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-md cursor-pointer ${
                isNightMode
                  ? isPlaying
                    ? 'bg-cyan-400 text-stone-950 ring-4 ring-cyan-400/30 animate-pulse'
                    : 'bg-white text-stone-950 hover:bg-cyan-50'
                  : isPlaying
                  ? 'bg-[#2D261F] text-[#FAF8F5] ring-4 ring-[#2D261F]/15'
                  : 'bg-[#2D261F] text-[#FAF8F5] hover:bg-[#3D342B]'
              }`}
            >
              {isLoadingAudio ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-5 h-5 fill-current" />
              ) : (
                <Play className="w-5 h-5 fill-current ml-0.5" />
              )}
            </button>

            {/* Interactive Sound Waveform & Progress Scrubber */}
            <div
              onClick={handleSeek}
              className="flex-1 flex items-center gap-0.5 sm:gap-1 h-10 px-1 cursor-pointer select-none group"
              title="Click anywhere to jump"
            >
              {WAVEFORM_HEIGHTS.map((heightPercent, index) => {
                const barProgress = (index / WAVEFORM_HEIGHTS.length) * 100;
                const isPlayed = barProgress <= progressPercent;

                return (
                  <div
                    key={index}
                    className="flex-1 flex items-center justify-center h-full"
                  >
                    <div
                      className={`w-full max-w-[4px] rounded-full transition-all duration-150 ${
                        isPlayed
                          ? isNightMode
                            ? 'bg-cyan-300'
                            : 'bg-[#5C452D]'
                          : isNightMode
                          ? 'bg-white/20 group-hover:bg-white/30'
                          : 'bg-[#DCD2C2] group-hover:bg-[#C8BCAB]'
                      }`}
                      style={{
                        height: `${Math.max(6, Math.round((heightPercent / 100) * 28))}px`,
                        transform: isPlaying && isPlayed ? 'scaleY(1.15)' : 'scaleY(1)',
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Time display */}
          <div className="flex items-center justify-between text-[11px] opacity-75 px-1 font-mono tabular-nums">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
