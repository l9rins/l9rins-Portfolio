"use client";

import { useEffect, useRef, useState, ViewTransition } from "react";
import Image from "next/image";
import type { Project } from "@/lib/projects";
import { pad2, projects } from "@/lib/projects";
import { mediaVT } from "@/lib/transitions";

/**
 * Project media, framed like a monitor feed: corner registration marks, a
 * mono caption strip (index · name, and a live timecode while video plays),
 * and colour that develops in on hover/focus or while the video is rolling.
 *
 * The frame itself is the shared element (<ViewTransition name="media-…">)
 * that morphs into the case-study hero, so it reads as one object moving
 * between pages.
 *
 * Video is muted and crossfades in over the cover only once it is actually
 * playing (see the playback policy below), so there is never a jump to a
 * blank first frame.
 */
export function ProjectMedia({
  project,
  variant,
  sizes,
  priority = false,
}: {
  project: Project;
  variant: "featured" | "card";
  sizes: string;
  priority?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const index = pad2(projects.findIndex((p) => p.slug === project.slug) + 1);

  // Playback policy. The featured reel (and every reel on touch screens,
  // where there is no hover) plays while at least half of it is on screen.
  // Grid reels on a mouse/trackpad play on hover or keyboard focus and pause
  // on leave, so only one thing moves at a time. Reduced motion or Data Saver
  // keeps every reel a still unless the visitor hovers or focuses it.
  const autoplay = useRef(false);
  useEffect(() => {
    const v = videoRef.current;
    const frame = frameRef.current;
    if (!v || !frame) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const touch = window.matchMedia("(hover: none)").matches;
    if (reduce || saveData || (variant !== "featured" && !touch)) return;
    autoplay.current = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      },
      { threshold: 0.5 }
    );
    io.observe(frame);
    return () => io.disconnect();
  }, [variant]);

  const hoverPlay = () => {
    const v = videoRef.current;
    if (!v || !v.paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.preload = "auto";
    v.play().catch(() => {});
  };
  const hoverPause = () => {
    const v = videoRef.current;
    if (!v || autoplay.current) return;
    v.pause();
  };

  return (
    <div
      ref={frameRef}
      className={`media-frame ${variant === "featured" ? "media-frame-featured" : ""}`}
      data-playing={playing}
      onPointerEnter={hoverPlay}
      onPointerLeave={hoverPause}
      onFocus={hoverPlay}
      onBlur={hoverPause}
    >
      <ViewTransition {...mediaVT(project.slug)}>
        <div className="media-surface">
          <div className="media-parallax">
            <Image
              src={project.image}
              alt=""
              fill
              sizes={sizes}
              priority={priority}
              className="media-img object-cover"
            />
            {project.video && (
              <video
                ref={videoRef}
                src={project.video}
                poster={project.poster}
                loop
                muted
                playsInline
                preload="none"
                aria-hidden="true"
                className="media-img media-video absolute inset-0 w-full h-full object-cover"
                onPlaying={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
              />
            )}
          </div>
        </div>
      </ViewTransition>

      {/* Monitor overlay: registration marks + caption strip. Decorative. */}
      <div className="media-hud" aria-hidden="true">
        <span className="media-reg media-reg-tl" />
        <span className="media-reg media-reg-tr" />
        <span className="media-reg media-reg-bl" />
        <span className="media-reg media-reg-br" />
        <span className="media-cap media-cap-tl">
          {index} · {project.title}
        </span>
        <span className="media-cap media-cap-tr">
          {project.video ? (
            <>
              <span className="media-rec" data-on={playing} />
              {playing ? timecode(time) : "Video"}
            </>
          ) : (
            project.tags[0]
          )}
        </span>
      </div>
    </div>
  );
}

/** 00:03:12 → "00:03" style timecode with frames dropped. */
export function timecode(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}
