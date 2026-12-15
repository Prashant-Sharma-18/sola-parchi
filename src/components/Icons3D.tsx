interface IconProps {
  size?: number;
}

export function Icon3DParchi({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="parchiBody" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDF8" />
          <stop offset="55%" stopColor="#F1E6D2" />
          <stop offset="100%" stopColor="#DFCEB0" />
        </linearGradient>
        <linearGradient id="parchiFold" x1="28" y1="6" x2="38" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6D5B8" />
          <stop offset="100%" stopColor="#BFA882" />
        </linearGradient>
      </defs>
      <rect x="10" y="6" width="28" height="36" rx="6" fill="url(#parchiBody)" />
      <path d="M29 6L38 15H32C30.3431 15 29 13.6569 29 12V6Z" fill="url(#parchiFold)" />
      <line x1="24" y1="12" x2="24" y2="38" stroke="#C5B393" strokeWidth="1.5" strokeDasharray="2 2" />
      <line x1="14" y1="24" x2="34" y2="24" stroke="#C5B393" strokeWidth="1.5" strokeDasharray="2 2" />
      <circle cx="24" cy="24" r="5" fill="#F0C640" />
    </svg>
  );
}

export function Icon3DTrophy({ size = 28 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="goldCup" x1="12" y1="6" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE885" />
          <stop offset="55%" stopColor="#F0C640" />
          <stop offset="100%" stopColor="#C48B16" />
        </linearGradient>
        <linearGradient id="goldBase" x1="16" y1="36" x2="32" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8F6312" />
          <stop offset="100%" stopColor="#5C3D07" />
        </linearGradient>
      </defs>
      <path d="M13 11H8C8 19 12 22 15 22" stroke="#F0C640" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M35 11H40C40 19 36 22 33 22" stroke="#D9A726" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M13 8H35V18C35 24.6 30.1 29 24 29C17.9 29 13 24.6 13 18V8Z" fill="url(#goldCup)" />
      <ellipse cx="20" cy="14" rx="3" ry="5" fill="#FFF7C2" opacity="0.55" />
      <rect x="21" y="28" width="6" height="8" rx="2" fill="#D9A726" />
      <rect x="15" y="36" width="18" height="6" rx="3" fill="url(#goldBase)" />
    </svg>
  );
}

export function Icon3DGlobe({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="globeSphere" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#B89CFF" />
          <stop offset="55%" stopColor="#7A4DE0" />
          <stop offset="100%" stopColor="#43238E" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="18" fill="url(#globeSphere)" />
      <ellipse cx="24" cy="24" rx="8" ry="18" stroke="#E8DFFF" strokeOpacity="0.45" strokeWidth="2" />
      <line x1="7" y1="24" x2="41" y2="24" stroke="#E8DFFF" strokeOpacity="0.45" strokeWidth="2" />
      <circle cx="17" cy="15" r="4" fill="#FFFFFF" opacity="0.3" />
    </svg>
  );
}

export function Icon3DBluetooth({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="btBadge" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6CE0FF" />
          <stop offset="100%" stopColor="#1E73E8" />
        </linearGradient>
      </defs>
      <rect x="7" y="6" width="34" height="36" rx="12" fill="url(#btBadge)" />
      <path
        d="M23 13V35L31 28L17 18M23 13L31 20L17 30"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Icon3DBot({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="botHead" x1="10" y1="12" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E4E7F2" />
          <stop offset="100%" stopColor="#8F97B2" />
        </linearGradient>
      </defs>
      <line x1="24" y1="6" x2="24" y2="14" stroke="#9A98AC" strokeWidth="3" strokeLinecap="round" />
      <circle cx="24" cy="6" r="3.5" fill="#3FD08B" />
      <rect x="9" y="13" width="30" height="26" rx="9" fill="url(#botHead)" />
      <rect x="14" y="20" width="20" height="10" rx="5" fill="#151520" />
      <circle cx="20" cy="25" r="2.5" fill="#3FD08B" />
      <circle cx="28" cy="25" r="2.5" fill="#3FD08B" />
    </svg>
  );
}

export function Icon3DUsers({ size = 26 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="userFront" x1="14" y1="12" x2="30" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFA97A" />
          <stop offset="100%" stopColor="#E05C3A" />
        </linearGradient>
        <linearGradient id="userBack" x1="24" y1="10" x2="40" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DE8C4" />
          <stop offset="100%" stopColor="#26A67B" />
        </linearGradient>
      </defs>
      <circle cx="31" cy="17" r="6" fill="url(#userBack)" />
      <path d="M22 36C22 30.5 26 27 31 27C36 27 40 30.5 40 36" fill="url(#userBack)" />
      <circle cx="19" cy="18" r="7" fill="url(#userFront)" />
      <path d="M8 39C8 32.5 13 28.5 19 28.5C25 28.5 30 32.5 30 39" fill="url(#userFront)" />
    </svg>
  );
}

export function Icon3DCoin({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="coinGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF1A8" />
          <stop offset="60%" stopColor="#F0C640" />
          <stop offset="100%" stopColor="#B88314" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="18" fill="url(#coinGrad)" />
      <circle cx="24" cy="24" r="13" stroke="#9D6B0B" strokeOpacity="0.4" strokeWidth="2" />
      <text x="24" y="30" textAnchor="middle" fontSize="18" fontWeight="800" fill="#634003">₹</text>
    </svg>
  );
}

export function Icon3DBook({ size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="bookCover" x1="8" y1="8" x2="38" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF8FA3" />
          <stop offset="100%" stopColor="#C93B5B" />
        </linearGradient>
      </defs>
      <rect x="10" y="7" width="28" height="34" rx="6" fill="url(#bookCover)" />
      <rect x="14" y="7" width="4" height="34" fill="#8C1F3A" />
      <rect x="22" y="15" width="11" height="4" rx="2" fill="#FFF0F3" />
      <rect x="22" y="23" width="8" height="3" rx="1.5" fill="#FFD6DE" />
    </svg>
  );
}

export function IconBackArrow({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 19L8 12L15 5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Icon3DFlame({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="flameOuter" x1="24" y1="6" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFB84D" />
          <stop offset="100%" stopColor="#E0453A" />
        </linearGradient>
      </defs>
      <path
        d="M25 6C25 6 37 16 37 28C37 35.7 31.2 42 24 42C16.8 42 11 35.7 11 28C11 21 15 16 18 13C18 17 20 19 22 19C20 14 25 6 25 6Z"
        fill="url(#flameOuter)"
      />
      <path
        d="M24 22C24 22 30 27 30 33C30 36.8 27.3 40 24 40C20.7 40 18 36.8 18 33C18 28 24 22 24 22Z"
        fill="#FFE47A"
      />
    </svg>
  );
}

export type ReactionId = 'fire' | 'eyes' | 'pray' | 'laugh' | 'skull' | 'party';

export function ReactionIcon3D({ id, size = 22 }: { id: string; size?: number }) {
  switch (id) {
    case 'fire':
      return <Icon3DFlame size={size} />;
    case 'eyes':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="24" rx="8" ry="11" fill="#F8F9FA" />
          <ellipse cx="32" cy="24" rx="8" ry="11" fill="#F8F9FA" />
          <circle cx="18" cy="25" r="4.5" fill="#181822" />
          <circle cx="34" cy="25" r="4.5" fill="#181822" />
          <circle cx="19.5" cy="23.5" r="1.5" fill="#FFFFFF" />
          <circle cx="35.5" cy="23.5" r="1.5" fill="#FFFFFF" />
        </svg>
      );
    case 'pray':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M23 9L13 28L21 35L23 22V9Z" fill="#FFD089" />
          <path d="M25 9L35 28L27 35L25 22V9Z" fill="#F5B461" />
          <path d="M18 35H30L32 41H16L18 35Z" fill="#7A4DE0" />
        </svg>
      );
    case 'laugh':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="#F0C640" />
          <path d="M15 19L19 16L21 20" stroke="#0B0B10" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M33 19L29 16L27 20" stroke="#0B0B10" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 26C16.5 32.5 31.5 32.5 33 26H15Z" fill="#0B0B10" />
          <path d="M18 26H30V28.5H18V26Z" fill="#FFFFFF" />
        </svg>
      );
    case 'skull':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path
            d="M24 8C15.2 8 9 14.3 9 22.5C9 27.5 11.7 31.5 15 34V39C15 40.1 15.9 41 17 41H31C32.1 41 33 40.1 33 39V34C36.3 31.5 39 27.5 39 22.5C39 14.3 32.8 8 24 8Z"
            fill="#EDEAF4"
          />
          <circle cx="18" cy="23" r="4" fill="#181822" />
          <circle cx="30" cy="23" r="4" fill="#181822" />
          <path d="M22 31L24 28L26 31H22Z" fill="#181822" />
          <line x1="20" y1="36" x2="20" y2="41" stroke="#181822" strokeWidth="2" />
          <line x1="24" y1="36" x2="24" y2="41" stroke="#181822" strokeWidth="2" />
          <line x1="28" y1="36" x2="28" y2="41" stroke="#181822" strokeWidth="2" />
        </svg>
      );
    case 'party':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <path d="M10 38L18 16L32 30L10 38Z" fill="#F0C640" />
          <path d="M14 27L25 23L28 26L13 31L14 27Z" fill="#E0453A" />
          <circle cx="31" cy="13" r="3" fill="#7A4DE0" />
          <circle cx="38" cy="21" r="2.5" fill="#3FD08B" />
          <circle cx="24" cy="9" r="2.5" fill="#FF8FA3" />
        </svg>
      );
  }
}
