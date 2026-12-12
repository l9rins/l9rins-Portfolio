"use client";

import { useCallback, useEffect, useRef, useState, ViewTransition, type CSSProperties } from "react";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import type { Project } from "@/lib/projects";
import { mediaVT } from "@/lib/transitions";
import { timecode } from "@/components/media/ProjectMedia";

/**
 * The case-study hero: the same frame as the home card (shared element), now
 * at full width and in full colour, which develops in as you arrive.
 *
 * With a video it becomes a small player: play/pause, a scrub bar (a real
 * range input underneath, so arrows/Home/End work), a timecode, mute, and a
 * filmstrip of chapters that seeks on click. Space toggles playback when the
 * player has focus. Reduced motion: never autoplays.
 */
export function CaseMedia({ project, index, total }: { project: Project; index: string; total: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const hasVideo = Boolean(project.video);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    // Metadata can arrive before hydration attaches onLoadedMetadata.
    if (v.readyState >= 1 && Number.isFinite(v.duration)) setDuration(v.duration);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const seek = (t: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = t;
    setTime(t);
    if (v.paused) v.play().catch(() => {});
  };

  const progress = duration ? time / duration : 0;
  const chapters = project.chapters ?? [];
  const activeChapter = chapters.reduce((acc, c, i) => (time >= c.t ? i : acc), 0);

  return (
    <div className="case-media">
      <div
        className="media-frame media-frame-hero"
        data-playing={playing}
        onKeyDown={(e) => {
          if (hasVideo && e.key === " " && e.target === e.currentTarget) {
            e.preventDefault();
            toggle();
          }
        }}
        tabIndex={hasVideo ? 0 : undefined}
        role={hasVideo ? "group" : undefined}
        aria-label={hasVideo ? `${project.title} video. Press Space to play or pause.` : undefined}
        data-cursor-label={hasVideo ? (playing ? "Pause" : "Play") : undefined}
        onClick={(e) => {
          if (hasVideo && (e.target as HTMLElement).closest("[data-player-ui]") === null) toggle();
        }}
      >
        <ViewTransition {...mediaVT(project.slug)}>
          <div className="media-surface">
            <div className="media-develop">
              <Image src={project.image} alt="" fill priority sizes="(max-width: 1100px) 100vw, 1100px" className="media-img object-cover" />
              {hasVideo && (
                <video
                  ref={videoRef}
                  src={project.video}
                  poster={project.poster}
                  loop
                  muted={muted}
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                  className="media-img absolute inset-0 w-full h-full object-cover"
                  onPlaying={() => setPlaying(true)}
                  onPause={() => setPlaying(false)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                />
              )}
            </div>
          </div>
        </ViewTransition>

        <div className="media-hud" aria-hidden="true">
          <span className="media-reg media-reg-tl" />
          <span className="media-reg media-reg-tr" />
          <span className="media-reg media-reg-bl" />
          <span className="media-reg media-reg-br" />
          <span className="media-cap media-cap-tl">
            {index} / {total} · {project.title}
          </span>
          <span className="media-cap media-cap-tr">
            {hasVideo ? (
              <>
                <span className="media-rec" data-on={playing} />
                {timecode(time)} / {timecode(duration)}
              </>
            ) : (
              project.tags.join(" · ")
            )}
          </span>
        </div>

        {hasVideo && (
          <div className="player" data-player-ui>
            <button type="button" onClick={toggle} className="player-btn press" aria-label={playing ? "Pause video" : "Play video"}>
              <span className="icon-swap" aria-hidden="true">
                <Pause className="w-3.5 h-3.5" data-state={playing ? "in" : "out"} />
                <Play className="w-3.5 h-3.5" data-state={playing ? "out" : "in"} />
              </span>
            </button>
            <div className="player-track" style={{ "--p": progress } as CSSProperties}>
              <span className="player-fill" aria-hidden="true" />
              {chapters.map((c) => (
                <span key={c.t} className="player-tick" style={{ left: `${duration ? (c.t / duration) * 100 : 0}%` }} aria-hidden="true" />
              ))}
              <input
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={time}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="Seek"
                aria-valuetext={`${timecode(time)} of ${timecode(duration)}`}
                className="player-range"
              />
            </div>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="player-btn press"
              aria-label={muted ? "Unmute" : "Mute"}
              aria-pressed={!muted}
            >
              <span className="icon-swap" aria-hidden="true">
                <VolumeX className="w-3.5 h-3.5" data-state={muted ? "in" : "out"} />
                <Volume2 className="w-3.5 h-3.5" data-state={muted ? "out" : "in"} />
              </span>
            </button>
          </div>
        )}
      </div>

      {chapters.length > 0 && (
        <ol className="filmstrip" aria-label="Chapters">
          {chapters.map((c, i) => (
            <li key={c.t}>
              <button
                type="button"
                onClick={() => seek(c.t)}
                className="filmstrip-btn press"
                data-active={i === activeChapter}
                aria-label={`Jump to ${timecode(c.t)}`}
                aria-current={i === activeChapter ? "true" : undefined}
              >
                <Image src={c.src} alt="" width={192} height={108} className="filmstrip-img" />
                <span className="filmstrip-t">{timecode(c.t)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
