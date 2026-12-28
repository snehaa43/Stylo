import Image from "next/image";
import { cn } from "@/utils/cn";

interface StyloWordmarkProps {
  className?: string;
  /** Visual height class (default: "h-6 sm:h-7") */
  sizeClassName?: string;
  /** Whether to show the circular Stylo wardrobe emblem beside the wordmark */
  showMark?: boolean;
}

/**
 * Stylo brand lockup: circular wardrobe-rack emblem paired with the custom
 * Art Nouveau high-contrast "STYLO" wordmark.
 */
export function StyloWordmark({
  className,
  sizeClassName = "h-6 sm:h-7",
  showMark = true,
}: StyloWordmarkProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none leading-none",
        className
      )}
    >
      {showMark ? (
        <Image
          src="/images/stylo-logo.png"
          alt=""
          width={36}
          height={36}
          aria-hidden="true"
          className="h-8 w-8 shrink-0 rounded-full object-contain sm:h-9 sm:w-9"
        />
      ) : null}
      <svg
        viewBox="0 0 240 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={cn("w-auto", sizeClassName)}
      >
        {/* S — sculpted Art Nouveau double-wave S with tapered calligraphic flick */}
        <path
          d="M 46.8 11.4 C 41.6 7.4, 34.8 6.0, 27.6 6.4 C 17.6 7.0, 10.2 13.0, 9.2 21.8 L 13.0 22.0 C 13.8 14.8, 19.6 10.0, 28.0 9.6 C 34.4 9.3, 40.4 10.8, 45.2 14.6 Z"
          fill="currentColor"
        />
        <path
          d="M 1.5 20.6 C 7.2 22.8, 13.4 23.0, 21.2 22.4 C 28.6 21.8, 36.2 22.4, 42.4 25.4 C 49.4 28.8, 53.6 34.4, 53.6 41.4 C 53.6 51.0, 43.2 57.6, 28.2 57.6 C 19.2 57.6, 12.2 55.2, 6.8 50.8 L 8.4 47.4 C 13.4 51.6, 20.0 54.0, 28.2 54.0 C 40.4 54.0, 49.2 48.6, 49.2 41.2 C 49.2 35.4, 45.4 30.8, 39.2 28.2 C 33.8 25.9, 26.8 25.4, 19.8 26.0 C 12.2 26.6, 5.4 25.4, 1.5 20.6 Z"
          fill="currentColor"
        />
        <path
          d="M 9.6 30.2 C 13.4 34.4, 19.2 35.8, 26.4 35.2 C 33.4 34.6, 39.2 33.2, 44.8 34.6 C 40.0 36.4, 34.0 37.8, 26.2 38.6 C 17.8 39.4, 11.4 37.2, 8.6 31.4 Z"
          fill="currentColor"
        />

        {/* T — tall high-contrast architectural stem + subtle flared top bar */}
        <path
          d="M 59.0 9.4 C 71.0 10.6, 84.0 10.6, 96.0 9.4 L 96.0 12.0 C 84.0 12.6, 71.0 12.6, 59.0 12.0 Z"
          fill="currentColor"
        />
        <path
          d="M 75.3 10.6 H 79.8 V 56.2 H 75.3 Z"
          fill="currentColor"
        />

        {/* Y — sculpted thick left arm, fine right arm, crisp vertical stem */}
        <path
          d="M 100.5 9.6 H 105.6 L 122.4 35.4 L 118.4 37.6 Z"
          fill="currentColor"
        />
        <path
          d="M 138.6 9.6 H 141.6 L 122.5 37.4 L 120.4 35.6 Z"
          fill="currentColor"
        />
        <path
          d="M 118.8 34.6 H 123.3 V 56.2 H 118.8 Z"
          fill="currentColor"
        />

        {/* L — tall sculpted stem flowing into a tapered Art Nouveau wave across O */}
        <path
          d="M 150.5 9.6 H 155.0 V 56.2 H 150.5 Z"
          fill="currentColor"
        />
        <path
          d="M 152.6 56.0 C 160.2 44.0, 171.8 40.6, 185.2 44.2 C 197.4 47.4, 211.0 49.4, 226.4 41.2 L 227.6 43.2 C 212.0 52.6, 197.2 51.0, 184.4 47.6 C 172.2 44.4, 162.4 47.2, 155.0 56.2 Z"
          fill="currentColor"
        />

        {/* O — tall high-contrast luxury oval */}
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M 212.5 8.4 C 226.4 8.4, 236.2 19.0, 236.2 32.8 C 236.2 46.6, 226.4 57.2, 212.5 57.2 C 198.6 57.2, 188.8 46.6, 188.8 32.8 C 188.8 19.0, 198.6 8.4, 212.5 8.4 Z M 212.5 11.1 C 201.4 11.1, 193.7 20.6, 193.7 32.8 C 193.7 45.0, 201.4 54.5, 212.5 54.5 C 223.6 54.5, 231.3 45.0, 231.3 32.8 C 231.3 20.6, 223.6 11.1, 212.5 11.1 Z"
          fill="currentColor"
        />
      </svg>
      <span className="sr-only">Stylo</span>
    </span>
  );
}
