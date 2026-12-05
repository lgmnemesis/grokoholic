import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

const VIDEO_ID = "S_uEx1OHV8c";
const POSTER = `https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`;

type YtPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (s: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  getAvailableQualityLevels?: () => string[];
  setPlaybackQuality?: (q: string) => void;
  setPlaybackQualityRange?: (min: string, max: string) => void;
  destroy: () => void;
};

const QUALITY_RANK = ["highres", "hd2160", "hd1440", "hd1080", "hd720", "large", "medium", "small"];

function setHighestQuality(yt: YtPlayer) {
  try {
    const levels = yt.getAvailableQualityLevels?.() ?? [];
    const pick = QUALITY_RANK.find((q) => levels.includes(q)) ?? levels[0] ?? "highres";
    yt.setPlaybackQuality?.(pick);
    yt.setPlaybackQualityRange?.(pick, pick);
  } catch {
    /* quality API is best-effort */
  }
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: string | HTMLElement,
        opts: {
          host?: string;
          videoId: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, string | number>;
          events?: {
            onReady?: (e: { target: YtPlayer }) => void;
            onStateChange?: (e: { data: number; target: YtPlayer }) => void;
          };
        },
      ) => YtPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number; BUFFERING: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

function loadYtApi() {
  if (window.YT?.Player) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve();
    };
    if (!document.querySelector("script[src='https://www.youtube.com/iframe_api']")) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(s);
    }
  });
}

export function EcoFilm() {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YtPlayer | null>(null);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(true);
  const [ended, setEnded] = useState(false);
  const [live, setLive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!started || !hostRef.current) return;
    let cancelled = false;
    const wrap = hostRef.current;
    const mount = document.createElement("div");
    wrap.appendChild(mount);

    loadYtApi().then(() => {
      if (cancelled || !window.YT || playerRef.current) return;
      playerRef.current = new window.YT.Player(mount, {
        host: "https://www.youtube-nocookie.com",
        videoId: VIDEO_ID,
        width: 1920,
        height: 1080,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          cc_load_policy: 0,
          iv_load_policy: 3,
          playsinline: 1,
          vq: "highres",
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            setHighestQuality(e.target);
            e.target.playVideo();
            setPaused(false);
            setDuration(e.target.getDuration() || 0);
          },
          onStateChange: (e) => {
            const S = window.YT?.PlayerState;
            if (!S) return;
            if (e.data === S.PLAYING) {
              setHighestQuality(e.target);
              setPaused(false);
              setEnded(false);
              setLive(true);
              setDuration(e.target.getDuration() || 0);
            }
            if (e.data === S.PAUSED) setPaused(true);
            if (e.data === S.ENDED) {
              setPaused(true);
              setEnded(true);
              setProgress(1);
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
      mount.remove();
    };
  }, [started]);

  useEffect(() => {
    if (!started || paused) return;
    const id = window.setInterval(() => {
      const yt = playerRef.current;
      try {
        if (!yt || typeof yt.getDuration !== "function") return;
        const d = yt.getDuration() || duration;
        const t = yt.getCurrentTime() || 0;
        if (d) setProgress(Math.min(1, t / d));
      } catch {
        /* API not ready */
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [started, paused, duration]);

  function toggle() {
    const yt = playerRef.current;
    if (!started) {
      setStarted(true);
      setPaused(false);
      return;
    }
    try {
      if (!yt || typeof yt.playVideo !== "function") return;
      if (ended) {
        yt.seekTo(0, true);
        yt.playVideo();
        setEnded(false);
        setPaused(false);
        return;
      }
      if (paused) {
        yt.playVideo();
        setPaused(false);
      } else {
        yt.pauseVideo();
        setPaused(true);
      }
    } catch {
      /* API not ready */
    }
  }

  function seek(ratio: number) {
    const yt = playerRef.current;
    try {
      if (!yt || typeof yt.getDuration !== "function") return;
      const d = yt.getDuration() || duration;
      if (!d) return;
      yt.seekTo(ratio * d, true);
      setProgress(ratio);
    } catch {
      /* API not ready */
    }
  }

  const showChrome = !live || paused || ended;

  return (
    <div className="eco-root eco-film-page">
      <main className="eco-hero">
        <h1>Holochain</h1>
        <p className="eco-pitch">
          Peers. Rules. Islands. Apps you run yourself — without a central boss of the truth.
        </p>
        <p className="eco-subline">
          Holochain apps run on peers’ devices with shared validation rules — not on one global chain or a central app server.
        </p>

        <div className="eco-player">
          {started ? <div ref={hostRef} className="eco-yt" /> : null}
          {!live || ended ? <img src={POSTER} alt="" className="eco-still" /> : null}

          <button
            type="button"
            className="eco-shade"
            onClick={toggle}
            aria-label={started && !paused ? "Pause film" : "Play Holochain film"}
          >
            {showChrome ? (
              <span className="eco-play">
                <Play className="size-8" fill="currentColor" aria-hidden />
              </span>
            ) : (
              <span className="eco-pause-hint">
                <Pause className="size-5" fill="currentColor" aria-hidden />
              </span>
            )}
          </button>

          {started ? (
            <label className="eco-progress">
              <span className="sr-only">Film position</span>
              <input
                type="range"
                min={0}
                max={1000}
                value={Math.round(progress * 1000)}
                onChange={(e) => seek(Number(e.target.value) / 1000)}
                onClick={(e) => e.stopPropagation()}
              />
            </label>
          ) : null}
        </div>
      </main>
    </div>
  );
}
