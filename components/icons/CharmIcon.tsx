import React from "react";
import type { CharmType } from "@/lib/types";

interface CharmIconProps {
  type: CharmType;
  className?: string;
}

export function CharmIcon({ type, className = "w-5 h-5" }: CharmIconProps) {
  switch (type) {
    case "star":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 2.5l2.75 5.85 6.45.8-4.75 4.45 1.2 6.4L12 16.9 6.35 20l1.2-6.4L2.8 9.15l6.45-.8L12 2.5z"
            fill="currentColor"
            fillOpacity="0.22"
          />
        </svg>
      );
    case "bell":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M18 15v-4a6 6 0 10-12 0v4l-2 2.5h16L18 15z"
            fill="currentColor"
            fillOpacity="0.2"
          />
          <path d="M10 17.5a2 2 0 004 0" />
          <circle cx="12" cy="4" r="1.2" />
        </svg>
      );
    case "snowflake":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1" />
          <path d="M10 4l2 2 2-2M10 20l2-2 2 2M4 10l2 2-2 2M20 10l-2 2 2 2" />
        </svg>
      );
    case "pine":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 3L7 9.5h3L5.5 15h3.5L5 19.5h14L15 15h3.5L14 9.5h3L12 3z"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <path d="M12 19.5V22" />
        </svg>
      );
    case "gift":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect
            x="3.5"
            y="8"
            width="17"
            height="4"
            rx="1"
            fill="currentColor"
            fillOpacity="0.2"
          />
          <path d="M5 12v8a1 1 0 001 1h12a1 1 0 001-1v-8M12 8v13" />
          <path d="M12 8H8.5a2.2 2.2 0 110-4.4C10.8 3.6 12 8 12 8zm0 0h3.5a2.2 2.2 0 100-4.4C13.2 3.6 12 8 12 8z" />
        </svg>
      );
    case "reindeer":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M7 4v3.5L9.5 10M5 5.5L7 7M17 4v3.5L14.5 10M19 5.5L17 7" />
          <ellipse
            cx="12"
            cy="14.5"
            rx="4.8"
            ry="5.2"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <circle cx="10.3" cy="13.5" r="0.7" fill="currentColor" />
          <circle cx="13.7" cy="13.5" r="0.7" fill="currentColor" />
          <circle cx="12" cy="16.5" r="1.2" fill="currentColor" />
        </svg>
      );
    case "candle":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path
            d="M12 2.8c1.7 2 2.4 3.4 2.4 4.6a2.4 2.4 0 11-4.8 0c0-1.2.7-2.6 2.4-4.6z"
            fill="currentColor"
            fillOpacity="0.35"
          />
          <rect
            x="8.5"
            y="10.5"
            width="7"
            height="10"
            rx="1.2"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M6 20.5h12" />
        </svg>
      );
    case "angel":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <ellipse cx="12" cy="4.2" rx="3.4" ry="1.1" />
          <circle cx="12" cy="8.2" r="2.1" />
          <path
            d="M8.5 19.5L12 11.2l3.5 8.3H8.5z"
            fill="currentColor"
            fillOpacity="0.22"
          />
          <path d="M10.2 12.2C6.8 10.5 4 11.5 3.5 14.5c2.4.3 4.5-.2 6.1-1.3M13.8 12.2c3.4-1.7 6.2-.7 6.7 2.3-2.4.3-4.5-.2-6.1-1.3" />
        </svg>
      );
  }
}
