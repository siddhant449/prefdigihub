/** The four platforms named in the intro, in their own colours. Decorative: the name is always written next to them. */
type MarkProps = { className?: string };

export type SocialKey = "Instagram" | "Facebook" | "LinkedIn" | "YouTube";

const PATHS: Record<Exclude<SocialKey, "Instagram">, { fill: string; d: string }> = {
  Facebook: {
    fill: "#0866FF",
    d: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  LinkedIn: {
    fill: "#0A66C2",
    d: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  YouTube: {
    fill: "#FF0033",
    d: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z",
  },
};

export function SocialMark({ name, className }: MarkProps & { name: SocialKey }) {
  if (name === "Instagram") {
    return (
      <span aria-hidden className={className} style={{ borderRadius: "28%", background: "radial-gradient(circle at 28% 105%, #FFD34E 0%, #FA8A3B 24%, #E8406F 52%, #A837B8 76%, #5B4FD6 100%)" }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" className="size-full">
          <rect x="5" y="5" width="14" height="14" rx="4.2" />
          <circle cx="12" cy="12" r="3.3" />
          <circle cx="16.1" cy="7.9" r="0.6" fill="#fff" strokeWidth="0.9" />
        </svg>
      </span>
    );
  }
  const { fill, d } = PATHS[name];
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      {name !== "LinkedIn" && <rect x="6" y="6" width="12" height="13" fill="#fff" />}
      {name === "LinkedIn" && <rect x="1.5" y="1.5" width="21" height="21" fill="#fff" />}
      <path d={d} fill={fill} />
      {name === "YouTube" && <path d="M9.545 15.568V8.432L15.818 12z" fill="#fff" />}
    </svg>
  );
}
