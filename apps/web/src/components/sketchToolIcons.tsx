import type { ReactNode } from "react";

// Vector replacements for the sketch toolbar's raster art. A shared viewBox
// keeps the same control footprint and inherits light/dark/active ink.
const marks = {
  line: <><path d="M5 19 19 5" /><circle cx="5" cy="19" r="2" fill="currentColor" /><circle cx="19" cy="5" r="2" fill="currentColor" /></>,
  bezier: <><path d="M4 18C4 3 20 3 20 18M4 5v13M20 5v13" /><path d="M2 3h4v4H2ZM18 3h4v4h-4Z" fill="currentColor" stroke="none" /><circle cx="4" cy="18" r="2" fill="currentColor" /><circle cx="20" cy="18" r="2" fill="currentColor" /></>,
  smooth: <><path d="M3 16C6 2 9 21 13 10S19 4 21 15" /><circle cx="3" cy="16" r="1.5" fill="currentColor" /><circle cx="13" cy="10" r="1.5" fill="currentColor" /><circle cx="21" cy="15" r="1.5" fill="currentColor" /></>,
  select: <><path d="M5 3v17l5-5 4 6 3-2-4-6h7Z" fill="currentColor" opacity="0.3" /><path d="M5 3v17l5-5 4 6 3-2-4-6h7Z" /></>,
  image: <><rect x="3" y="3" width="15" height="16" rx="2" /><circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" /><path d="m3 16 5-5 5 5 3-3M19 15v7M15.5 18.5h7" /></>,
  refine: <><path d="m3 18 7-11 7 8 4-9" /><circle cx="10" cy="7" r="2" fill="currentColor" /><circle cx="17" cy="15" r="2" fill="currentColor" /><path d="M4 3v5M1.5 5.5h5" /></>,
  erase: <><path d="m4 13 10-10 7 7-10 10H8Z" fill="currentColor" opacity="0.28" /><path d="m4 13 10-10 7 7-10 10H8ZM8 9l7 7M11 20h10" /></>,
  measure: <><path d="m3 16 13-13 5 5L8 21Z" fill="currentColor" opacity="0.28" /><path d="m3 16 13-13 5 5L8 21ZM7 12l2 2M11 8l2 2M15 4l2 2" /></>,
  sketchTo3d: <><path d="m3 11 9-5 9 5v8l-9 4-9-4Z" fill="currentColor" opacity="0.28" /><path d="m3 11 9 5 9-5M3 11v8l9 4 9-4v-8M12 16v7M12 2v9M8 6l4-4 4 4" /></>,
  editSketchTo3d: <><path d="M3 5h9M3 5v15h15v-8" /><path d="m9 14 10-10 3 3-10 10-4 1Z" fill="currentColor" opacity="0.28" /><path d="m9 14 10-10 3 3-10 10-4 1ZM17 6l3 3" /></>,
} satisfies Record<string, ReactNode>;

export function SketchReferenceIcon({ name }: { name: keyof typeof marks }) {
  return (
    <svg className="sketch-reference-icon" data-sketch-icon={name} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {marks[name]}
    </svg>
  );
}
