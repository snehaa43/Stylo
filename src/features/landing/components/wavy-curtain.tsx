interface WavyCurtainProps {
  fillColor: string;
  flip?: boolean;
}

/**
 * Organic deckle-edge / wavy SVG curtain rising between scroll chapters
 * (recreating Salterne's scroll-driven wavy section wipe).
 */
export function WavyCurtain({ fillColor, flip = false }: WavyCurtainProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-[58px] z-10 h-[60px] w-full overflow-hidden leading-none sm:-top-[86px] sm:h-[88px]"
    >
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className={`h-full w-full ${flip ? "-scale-x-100" : ""}`}
      >
        <path
          d="M0,62 C170,18 310,88 510,54 C710,20 880,82 1080,44 C1240,14 1360,52 1440,36 L1440,96 L0,96 Z"
          fill={fillColor}
        />
      </svg>
    </div>
  );
}
