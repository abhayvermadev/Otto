import React from 'react';

interface CalmingDoodlePatternProps {
  theme?: string;
  visible?: boolean;
}

export const CalmingDoodlePattern: React.FC<CalmingDoodlePatternProps> = ({
  theme,
  visible = true,
}) => {
  if (!visible) return null;

  const strokeColor =
    theme === 'twilight_purple'
      ? 'rgba(216, 180, 254, 0.04)'
      : theme === 'midnight_blue'
      ? 'rgba(186, 230, 253, 0.042)'
      : 'rgba(74, 55, 40, 0.032)';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 w-full h-full overflow-hidden z-0"
    >
      <svg
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id="otto-calming-doodles"
            width="220"
            height="220"
            patternUnits="userSpaceOnUse"
          >
            {/* Calm leaf */}
            <g
              transform="translate(25, 25)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M 12 28 C 12 18, 22 8, 30 6 C 30 14, 26 24, 12 28 Z" />
              <path d="M 12 28 C 18 20, 22 14, 28 8" />
              <path d="M 16 22 Q 13 17, 10 16" />
              <path d="M 21 16 Q 25 14, 27 15" />
            </g>

            {/* Crescent moon & gentle star */}
            <g
              transform="translate(145, 20)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M 18 6 A 12 12 0 1 0 24 24 A 10 10 0 0 1 18 6 Z" />
              <path d="M 28 8 L 28 14 M 25 11 L 31 11" strokeWidth="1" />
              <circle cx="6" cy="10" r="0.8" fill={strokeColor} />
            </g>

            {/* Zen stones */}
            <g
              transform="translate(25, 130)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.1"
              strokeLinecap="round"
            >
              <ellipse cx="20" cy="24" rx="16" ry="6" />
              <ellipse cx="20" cy="15" rx="12" ry="5" />
              <ellipse cx="20" cy="8" rx="8" ry="3.5" />
            </g>

            {/* Warm teacup */}
            <g
              transform="translate(95, 80)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="6" y="10" width="16" height="15" rx="3.5" />
              <path d="M 22 13 C 26 13, 26 21, 22 21" />
              <path d="M 10 7 Q 12 5, 10 3" />
              <path d="M 15 8 Q 17 5, 15 2" />
            </g>

            {/* Gentle breath ripples */}
            <g
              transform="translate(90, 165)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.1"
              strokeLinecap="round"
            >
              <path d="M 4 8 Q 14 3, 24 8 T 44 8" />
              <path d="M 9 14 Q 19 9, 29 14 T 39 14" opacity="0.8" />
            </g>

            {/* Grounding circles */}
            <g
              transform="translate(150, 130)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.1"
              strokeLinecap="round"
            >
              <circle cx="18" cy="18" r="14" strokeDasharray="3 3" />
              <circle cx="18" cy="18" r="8" />
              <circle cx="18" cy="18" r="2.5" fill={strokeColor} />
            </g>

            {/* Floating cloud */}
            <g
              transform="translate(165, 75)"
              fill="none"
              stroke={strokeColor}
              strokeWidth="1.1"
              strokeLinecap="round"
            >
              <path d="M 6 16 C 4 16, 2 14, 3 12 C 4 9, 8 9, 10 11 C 12 7, 18 7, 20 10 C 23 10, 24 13, 23 15 C 23 16, 21 16, 19 16 Z" />
            </g>

            {/* Stardust accents */}
            <circle cx="68" cy="45" r="1.1" fill={strokeColor} />
            <circle cx="120" cy="35" r="0.9" fill={strokeColor} />
            <circle cx="75" cy="140" r="1" fill={strokeColor} />
            <circle cx="135" cy="130" r="0.8" fill={strokeColor} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#otto-calming-doodles)" />
      </svg>
    </div>
  );
};
