import React from 'react';

export type LogoTheme = 'midnight_blue' | 'twilight_purple' | 'day_linen' | string;

export interface OttoLogoProps {
  theme?: LogoTheme;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showPresenceDot?: boolean;
  className?: string;
}

const THEME_STYLES: Record<
  string,
  {
    bg: string;
    border: string;
    titleColor: string;
    taglineColor: string;
    dotBg: string;
    dotBorder: string;
  }
> = {
  day_linen: {
    bg: 'bg-[#ECE4D8]',
    border: 'border-[#DFD6C7]',
    titleColor: 'text-[#382B22]',
    taglineColor: 'text-[#7A6B5C]',
    dotBg: 'bg-[#4E8C55]',
    dotBorder: 'border-white',
  },
  midnight_blue: {
    bg: 'bg-[#17263E]',
    border: 'border-[#2A4269]',
    titleColor: 'text-[#EDF5FF]',
    taglineColor: 'text-[#8EB1D6]',
    dotBg: 'bg-[#38BDF8]',
    dotBorder: 'border-[#0F172A]',
  },
  twilight_purple: {
    bg: 'bg-[#2E1E3D]',
    border: 'border-[#4F3569]',
    titleColor: 'text-[#F5EDFC]',
    taglineColor: 'text-[#C6AADB]',
    dotBg: 'bg-[#C084FC]',
    dotBorder: 'border-[#1E1228]',
  },
};

const SIZE_STYLES: Record<
  string,
  {
    container: string;
    title: string;
    tagline: string;
    dot: string;
  }
> = {
  sm: {
    container: 'w-10 h-10 sm:w-11 sm:h-11',
    title: 'text-[12px] sm:text-[13px] tracking-normal',
    tagline: 'text-[6.5px] sm:text-[7px] -mt-0.5',
    dot: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5 border-[1.5px]',
  },
  md: {
    container: 'w-12 h-12',
    title: 'text-[15px] tracking-normal',
    tagline: 'text-[7.5px] -mt-0.5',
    dot: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5 border-[1.5px]',
  },
  lg: {
    container: 'w-22 h-22 sm:w-24 sm:h-24',
    title: 'text-[28px] sm:text-[30px] tracking-normal',
    tagline: 'text-[11px] sm:text-[12px] -mt-1',
    dot: 'w-4 h-4 bottom-0.5 right-0.5 border-2',
  },
  xl: {
    container: 'w-28 h-28 sm:w-32 sm:h-32',
    title: 'text-[36px] sm:text-[40px] tracking-normal',
    tagline: 'text-[13px] sm:text-[14px] -mt-1.5',
    dot: 'w-4 h-4 bottom-1 right-1 border-2',
  },
};

export const OttoLogo: React.FC<OttoLogoProps> = ({
  theme = 'day_linen',
  size = 'md',
  showPresenceDot = false,
  className = '',
}) => {
  const currentTheme = THEME_STYLES[theme] || THEME_STYLES.day_linen;
  const currentSize = SIZE_STYLES[size] || SIZE_STYLES.md;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      <div
        className={`rounded-full ${currentSize.container} ${currentTheme.bg} border ${currentTheme.border} shadow-xs flex items-center justify-center select-none overflow-hidden transition-colors duration-300`}
      >
        <span
          className={`${currentSize.title} ${currentTheme.titleColor} font-bold leading-none font-['Fraunces',Georgia,serif] text-center`}
        >
          OttO
        </span>
      </div>
      {showPresenceDot && (
        <span
          className={`absolute ${currentSize.dot} ${currentTheme.dotBg} ${currentTheme.dotBorder} rounded-full shadow-2xs transition-colors duration-300`}
        />
      )}
    </div>
  );
};
