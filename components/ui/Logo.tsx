interface LogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export function Logo({ variant = 'light', size = 'md' }: LogoProps) {
  const isDark = variant === 'dark';
  const boxClass = size === 'sm' ? 'w-7 h-7 rounded-[7px]' : 'w-8 h-8 rounded-[8px]';
  const textClass = size === 'sm' ? 'text-[14px]' : 'text-[15px]';

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${boxClass} ${
          isDark ? 'bg-white text-[#1c1a17]' : 'bg-[#1c1a17] text-[#fafafa]'
        } flex items-center justify-center shrink-0`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="3" y="9" width="2.5" height="6" rx="1.25" fill="currentColor" />
          <rect x="7.5" y="5" width="2.5" height="14" rx="1.25" fill="currentColor" />
          <rect x="12" y="3" width="2.5" height="18" rx="1.25" fill="#ff6020" />
          <rect x="16.5" y="6" width="2.5" height="12" rx="1.25" fill="currentColor" />
          <rect x="21" y="10" width="2" height="4" rx="1" fill="currentColor" />
        </svg>
      </span>
      <span
        className={`${textClass} font-display tracking-[-0.04em] leading-none`}
      >
        <span className={`font-bold ${isDark ? 'text-white' : 'text-[#1c1a17]'}`}>
          Vox
        </span>
        <span className={`font-medium ${isDark ? 'text-white/70' : 'text-[#7e7d7b]'}`}>
          Qualify
        </span>
      </span>
    </span>
  );
}
