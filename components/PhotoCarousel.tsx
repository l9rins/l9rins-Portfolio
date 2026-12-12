"use client";

import { useState } from "react";
import {
  motion,
  MotionConfig,
  useMotionValue,
  useTransform,
  animate,
} from "framer-motion";
import { pageZoom } from "@/lib/zoom";
import Image from "next/image";
import { RotateCcw } from "lucide-react";

interface Card {
  id: number;
  src: string;
  alt: string;
}

const initialCards: Card[] = [
  { id: 1, src: "/profile/1.png", alt: "Mark Lorenz Barangan" },
  { id: 2, src: "/profile/2.png", alt: "Mark Lorenz Barangan" },
  { id: 3, src: "/profile/3.png", alt: "Mark Lorenz Barangan" },
];

export function PhotoCarousel() {
  const [cards, setCards] = useState<Card[]>(initialCards);

  const resetCards = () => setCards(initialCards);

  // Drag deltas arrive in screen pixels; the page is zoomed (lib/zoom), so map
  // them to layout pixels and the photo stays under the finger/cursor.
  const toLayout = (p: { x: number; y: number }) => {
    const z = pageZoom();
    return { x: p.x / z, y: p.y / z };
  };

  return (
    <MotionConfig transformPagePoint={toLayout}>
      <div className="relative grid h-[190px] w-[145px] md:h-[233px] md:w-[175px] place-items-center mx-auto select-none">
        {/* Reset button when all cards swiped */}
        {cards.length === 0 && (
          <div style={{ gridRow: 1, gridColumn: 1 }} className="z-20">
            <button
              onClick={resetCards}
              className="press flex items-center gap-2 px-4 min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-white text-xs font-medium hover:bg-white/10 hover:border-white/25 transition-colors duration-150"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Show photos again
            </button>
          </div>
        )}

        {/* Stacked cards */}
        {cards.map((card, index) => {
          const depth = cards.length - 1 - index;
          return (
            <SwipeCard
              key={card.id}
              card={card}
              cards={cards}
              setCards={setCards}
              depth={depth}
            />
          );
        })}
      </div>
    </MotionConfig>
  );
}

function SwipeCard({
  card,
  cards,
  setCards,
  depth,
}: {
  card: Card;
  cards: Card[];
  setCards: React.Dispatch<React.SetStateAction<Card[]>>;
  depth: number;
}) {
  const x = useMotionValue(0);

  const rotateRaw = useTransform(x, [-150, 150], [-18, 18]);
  const opacity = useTransform(x, [-100, 0, 100], [0, 1, 0]);

  const isFront = card.id === cards[cards.length - 1]?.id;

  const rotate = useTransform(() => {
    const offset = isFront ? 0 : card.id % 2 ? 6 : -6;
    return `${rotateRaw.get() + offset}deg`;
  });

  const handleDragEnd = (_: unknown, info: { offset: { x: number } }) => {
    if (Math.abs(info.offset.x) > 100) {
      setCards((pv) => pv.filter((v) => v.id !== card.id));
    } else {
      animate(x, 0, { type: "spring", stiffness: 400, damping: 40 });
    }
  };

  const stackScale = isFront ? 1 : Math.max(0.85, 0.94 - depth * 0.04);

  // Keyboard: arrows (or Enter/Space) fling the front photo off the stack.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!isFront) return;
    const dir =
      e.key === "ArrowLeft"
        ? -1
        : ["ArrowRight", "Enter", " "].includes(e.key)
          ? 1
          : 0;
    if (!dir) return;
    e.preventDefault();
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) {
      setCards((pv) => pv.filter((v) => v.id !== card.id));
      return;
    }
    animate(x, dir * 160, { duration: 0.25, ease: [0.22, 1, 0.36, 1] }).then(
      () => setCards((pv) => pv.filter((v) => v.id !== card.id)),
    );
  };

  return (
    <motion.div
      className="portrait absolute h-[190px] w-[145px] md:h-[233px] md:w-[175px] origin-bottom overflow-hidden rounded-lg bg-zinc-950 hover:cursor-grab active:cursor-grabbing"
      style={{
        gridRow: 1,
        gridColumn: 1,
        x,
        opacity,
        rotate,
        boxShadow: isFront
          ? "0 10px 15px -3px rgb(0 0 0 / 0.3), 0 4px 6px -4px rgb(0 0 0 / 0.3)"
          : undefined,
      }}
      animate={{ scale: stackScale }}
      transition={{ scale: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } }}
      tabIndex={isFront ? 0 : -1}
      role={isFront ? "button" : undefined}
      aria-label={
        isFront
          ? "Photo of Mark. Press Enter or an arrow key for the next photo."
          : undefined
      }
      aria-hidden={isFront ? undefined : true}
      data-cursor-label={isFront ? "Drag" : undefined}
      data-front={isFront}
      onKeyDown={onKeyDown}
      drag={isFront ? "x" : false}
      dragConstraints={{ left: -150, right: 150, top: 0, bottom: 0 }}
      onDragEnd={handleDragEnd}
    >
      <Image
        src={card.src}
        alt={isFront ? card.alt : ""}
        width={175}
        height={233}
        sizes="(max-width: 768px) 145px, 175px"
        draggable={false}
        className="relative h-full w-full select-none object-cover"
      />
    </motion.div>
  );
}
