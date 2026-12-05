import { useId } from "react";

type Props = { size?: number };

/** The Geomind mark: a G drawn as the strata of the ground, cool at the surface and hot at depth,
 * around a glowing core of geothermal heat whose bar carries the heat out; small nodes on the
 * curve stand for the agents. */
export function Logo({ size = 24 }: Props) {
  const p = useId().replace(/:/g, "");
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64" className="flex-none">
      <defs>
        <linearGradient id={`${p}-bg`} x1="8" y1="4" x2="56" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#16244f" />
          <stop offset=".55" stopColor="#0a1230" />
          <stop offset="1" stopColor="#05091a" />
        </linearGradient>
        <radialGradient id={`${p}-warm`} cx="32" cy="48" r="26" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff6a3d" stopOpacity=".42" />
          <stop offset="1" stopColor="#ff6a3d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}-g`} x1="0" y1="14" x2="0" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a9c8ff" />
          <stop offset=".42" stopColor="#6d8dff" />
          <stop offset=".72" stopColor="#e2735a" />
          <stop offset="1" stopColor="#ff9a52" />
        </linearGradient>
        <linearGradient
          id={`${p}-bar`}
          x1="32"
          y1="0"
          x2="50.5"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffd2a8" />
          <stop offset="1" stopColor="#ff7a45" />
        </linearGradient>
        <radialGradient id={`${p}-core`} cx="31" cy="32" r="6.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6ea" />
          <stop offset=".45" stopColor="#ffc28f" />
          <stop offset="1" stopColor="#ff6a3d" />
        </radialGradient>
        <radialGradient id={`${p}-halo`} cx="32" cy="33" r="11" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ff9a52" stopOpacity=".55" />
          <stop offset="1" stopColor="#ff9a52" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${p}-sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".16" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill={`url(#${p}-bg)`} />
      <rect width="64" height="64" rx="15" fill={`url(#${p}-warm)`} />
      <path
        d="M15 1h34a14 14 0 0 1 14 14v6C44 27 20 27 1 21v-6A14 14 0 0 1 15 1z"
        fill={`url(#${p}-sheen)`}
      />
      <rect
        x=".5"
        y=".5"
        width="63"
        height="63"
        rx="14.5"
        fill="none"
        stroke="#fff"
        strokeOpacity=".14"
      />
      <path
        d="M21.48 36.83 A11.2 11.2 0 0 0 42.52 36.83"
        fill="none"
        stroke="#ff9a52"
        strokeOpacity=".5"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M43.39 18.42 A18.5 18.5 0 1 0 50.5 33.0"
        fill="none"
        stroke={`url(#${p}-g)`}
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <path
        d="M50.5 33.0 H37.5"
        stroke={`url(#${p}-bar)`}
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="33" r="11" fill={`url(#${p}-halo)`} />
      <circle cx="32" cy="33" r="5.2" fill={`url(#${p}-core)`} />
      <circle cx="20.61" cy="18.42" r="1.25" fill="#fff" fillOpacity=".85" />
      <circle cx="13.51" cy="32.35" r="1.25" fill="#fff" fillOpacity=".85" />
      <circle cx="19.62" cy="46.75" r="1.25" fill="#fff" fillOpacity=".85" />
    </svg>
  );
}
