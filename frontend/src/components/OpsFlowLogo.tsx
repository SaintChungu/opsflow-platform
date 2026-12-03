import React from 'react';

interface OpsFlowLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtext?: string;
}

export const OpsFlowLogo: React.FC<OpsFlowLogoProps> = ({ size = 'md', subtext }) => {
  const iconDim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const titleSize = size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconDim} rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 flex items-center justify-center text-white shadow-sm shadow-violet-600/20 shrink-0`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-[62%] h-[62%]"
          xmlns="http://w3.org"
        >
          <path
            d="M5 7.5C5 6.11929 6.11929 5 7.5 5H13.5C14.8807 5 16 6.11929 16 7.5C16 8.88071 14.8807 10 13.5 10H7.5C6.11929 10 5 8.88071 5 7.5Z"
            fill="currentColor"
          />
          <path
            d="M8 16.5C8 15.1193 9.11929 14 10.5 14H16.5C17.8807 14 19 15.1193 19 16.5C19 17.8807 17.8807 19 16.5 19H10.5C9.11929 19 8 17.8807 8 16.5Z"
            fill="currentColor"
            fillOpacity="0.72"
          />
          <circle cx="18.5" cy="7.5" r="2" fill="#34D399" />
        </svg>
      </div>
      <div>
        <span className={`${titleSize} font-bold tracking-tight text-zinc-950 block leading-none`}>
          OpsFlow
        </span>
        {subtext && (
          <span className="text-[11px] font-medium text-zinc-500 mt-1 block leading-none">
            {subtext}
          </span>
        )}
      </div>
    </div>
  );
};
