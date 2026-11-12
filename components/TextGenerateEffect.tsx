'use client';

import { useEffect, memo } from 'react';
import { motion, stagger, useAnimate, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

export const TextGenerateEffect = memo(function TextGenerateEffect({
  words,
  className,
  filter = true,
  duration = 0.8,
  speed = 0.15,
  initialDelay = 0,
}: {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
  speed?: number;
  initialDelay?: number;
}) {
  const [scope, animate] = useAnimate();
  const shouldReduceMotion = useReducedMotion();
  const wordsArray = words.split(' ').slice(0, 30);

  useEffect(() => {
    if (shouldReduceMotion) {
      animate('span', { opacity: 1, filter: 'none' }, { duration: 0 });
      return;
    }

    const timer = setTimeout(() => {
      animate(
        'span',
        {
          opacity: 1,
          filter: filter ? 'blur(0px)' : 'none',
        },
        {
          duration,
          delay: stagger(speed),
        }
      );
    }, initialDelay * 1000);

    return () => clearTimeout(timer);
  }, [animate, duration, filter, initialDelay, shouldReduceMotion, speed]);

  return (
    <div className={cn('font-bold', className)}>
      <div>
        <div style={{ fontSize: 'inherit' }}>
          <motion.div ref={scope} className="flex flex-wrap">
            {wordsArray.map((word, idx) => (
              <motion.span
                key={`${word}-${idx}`}
                className={`inline-block mr-[0.3em] ${shouldReduceMotion ? 'opacity-100' : 'opacity-0'}`}
                style={{
                  filter: filter && !shouldReduceMotion ? 'blur(3px)' : 'none',
                  fontSize: 'inherit',
                }}
              >
                {word}
              </motion.span>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
});
