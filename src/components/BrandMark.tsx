interface BrandMarkProps {
  variant?: 'dark' | 'light';
  size?: number;
  className?: string;
}

/**
 * Vector recreation of the verified Danscapes Landscapes circular leaf-stem emblem
 * observed on https://danscapeslandscape.wixsite.com/danscapeslandscapes.
 */
export function BrandMark({
  variant = 'dark',
  size = 36,
  className = '',
}: BrandMarkProps) {
  const circleFill = variant === 'dark' ? '#2F3527' : '#FFFFFF';
  const strokeColor = variant === 'dark' ? '#DFE4DB' : '#2F3527';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="24" cy="24" r="23" fill={circleFill} />
      {/* Central botanical stem rising cleanly from bottom edge */}
      <path
        d="M24 46V16.5"
        stroke={strokeColor}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Top left crown leaf */}
      <path
        d="M24 19C19.5 18.5 16.5 14.8 16.8 10.5C21.1 10.3 24.4 13.6 24 19Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Upper right leaf */}
      <path
        d="M24 24.5C28.5 24 31.8 20.8 31.6 16.4C27.2 16.2 23.9 19.6 24 24.5Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Middle left leaf */}
      <path
        d="M24 30.5C19.2 30 16 26.8 16.3 22.3C20.8 22.1 24.1 25.5 24 30.5Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Lower right leaf */}
      <path
        d="M24 36.2C28.6 35.8 31.7 32.6 31.5 28.4C27.2 28.2 24 31.4 24 36.2Z"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
