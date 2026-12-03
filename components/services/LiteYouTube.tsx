'use client';

import React, { useState } from 'react';

/**
 * A YouTube video that costs one thumbnail until it is asked for: a real button over the
 * thumbnail, and the youtube-nocookie player only after a click (no third-party script before).
 */
export function LiteYouTube({ id, title, minutes }: { id: string; title: string; minutes: number }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="lite-yt">
      <div className="lite-yt-frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" className="lite-yt-play" onClick={() => setPlaying(true)} aria-label={`Play: ${title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size YouTube thumbnail */}
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" width={480} height={360} loading="lazy" />
            <span className="lite-yt-icon" aria-hidden="true">
              ▶
            </span>
          </button>
        )}
      </div>
      <figcaption>
        {title} <span className="services-dim">· {minutes} min</span>
      </figcaption>
    </figure>
  );
}
