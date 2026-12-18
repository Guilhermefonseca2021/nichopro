export function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 1080 1080" role="img" aria-label="NichoPro" className="shrink-0 rounded-[22%]">
      <rect width="1080" height="1080" fill="#1a0f16" />
      <rect x="42" y="42" width="996" height="996" rx="72" fill="none" stroke="#6e2b33" strokeWidth="3" />
      <path fill="#fff3d6" d="M368 672V240h118l222 432H590L420 348v324z" />
      <path fill="#fff3d6" d="M622 672V240h92v432z" />
      <circle cx="792" cy="288" r="36" fill="#ff5a26" />
      <rect x="390" y="760" width="300" height="112" rx="56" fill="#ff5a26" />
      <text x="540" y="842" fontFamily="Arial, Helvetica, sans-serif" fontSize="72" fontWeight="800" fill="#ffffff" textAnchor="middle" letterSpacing="2">PRO</text>
    </svg>
  );
}
