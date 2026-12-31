const WHEELS = [108, 170, 432];
const BOLTS = [0, 90, 180, 270];

/** A loaded truck on the road. It takes the text color, on the primary color. It drives on phones. */
export function TruckScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 230"
      preserveAspectRatio="xMidYMax"
      fill="none"
      aria-hidden
      className={className}
    >
      <g className="max-md:motion-safe:animate-truck">
        {/* Sacks */}
        <g fill="currentColor" opacity="0.55">
          <rect x="66" y="62" width="62" height="30" rx="13" />
          <rect x="132" y="62" width="62" height="30" rx="13" />
          <rect x="198" y="62" width="62" height="30" rx="13" />
          <rect x="264" y="62" width="62" height="30" rx="13" />
          <rect x="100" y="30" width="62" height="30" rx="13" />
          <rect x="166" y="30" width="62" height="30" rx="13" />
          <rect x="232" y="30" width="62" height="30" rx="13" />
        </g>
        {/* Bed */}
        <rect x="44" y="94" width="306" height="74" rx="6" fill="currentColor" />
        <g className="stroke-primary" strokeWidth="4" opacity="0.5">
          <path d="M95 94v74M146 94v74M197 94v74M248 94v74M299 94v74M44 131h306" />
        </g>
        {/* Cab */}
        <path
          d="M360 66a10 10 0 0 1 10-10h66a14 14 0 0 1 13 9l17 45 22 9a12 12 0 0 1 8 11v46H360z"
          fill="currentColor"
        />
        <path d="M392 72h40a5 5 0 0 1 5 3l13 35h-58z" className="fill-primary" />
        <path d="M380 128h16" className="stroke-primary" strokeWidth="5" strokeLinecap="round" />
        <rect x="482" y="134" width="14" height="14" rx="4" className="fill-primary" opacity="0.6" />
        {/* Chassis */}
        <rect x="44" y="168" width="456" height="12" rx="4" fill="currentColor" opacity="0.8" />
      </g>
      {WHEELS.map((x) => (
        <g key={x} className="origin-center [transform-box:fill-box] max-md:motion-safe:animate-wheel">
          <circle cx={x} cy="184" r="30" className="fill-primary" />
          <circle cx={x} cy="184" r="24" fill="currentColor" />
          <circle cx={x} cy="184" r="8" className="fill-primary" />
          {BOLTS.map((angle) => (
            <circle
              key={angle}
              cx={x + 15}
              cy="184"
              r="2.5"
              className="fill-primary"
              transform={`rotate(${angle} ${x} 184)`}
            />
          ))}
        </g>
      ))}
      {/* Road. On phones it runs on to the edges of the screen. */}
      <g stroke="currentColor" strokeWidth="3">
        <path d="M0 210h560" opacity="0.6" className="max-md:hidden" />
        <path d="M14 224h532" strokeDasharray="36 24" opacity="0.4" className="max-md:hidden" />
        <path d="M-1000 210h2560" opacity="0.6" className="md:hidden" />
        <path
          d="M-1000 224h2560"
          strokeDasharray="36 24"
          opacity="0.5"
          className="motion-safe:animate-road md:hidden"
        />
      </g>
    </svg>
  );
}
