import * as React from "react";

/* -------------------------------------------------------------
   آیکون‌های SVG سفارشی وید استار (جایگزین متن در منوها)
------------------------------------------------------------- */

type IconProps = React.SVGProps<SVGSVGElement>;

function base(props: IconProps): IconProps {
  return {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    ...props,
  };
}

/* لوگوی وید استار — ستاره/خلأ */
export function LogoIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" />
    </svg>
  );
}

/* خانه */
export function HomeIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M3 12l9-9 9 9v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 21 12 18 15 21" />
    </svg>
  );
}

/* فروشگاه */
export function ShopIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M6 7h15l-1.5 9h-12z" />
      <path d="M6 7L5 3H2" />
      <circle cx="9" cy="20" r="1.6" />
      <circle cx="18" cy="20" r="1.6" />
    </svg>
  );
}

/* پنل کاربری / داشبورد */
export function PanelIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}

/* تیکت / پشتیبانی */
export function TicketIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 5v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2.5 2.5 0 0 0 0-5z" />
      <path d="M13 5v2" />
      <path d="M13 11v2" />
      <path d="M13 17v2" />
    </svg>
  );
}

/* ورود */
export function LoginIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  );
}

/* خروج */
export function LogoutIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

/* کپی */
export function CopyIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

/* تیک */
export function CheckIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/* آپلود */
export function UploadIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

/* سرور */
export function ServerIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <rect x="2" y="2" width="20" height="8" rx="2" />
      <rect x="2" y="14" width="20" height="8" rx="2" />
      <line x1="6" y1="6" x2="6.01" y2="6" />
      <line x1="6" y1="18" x2="6.01" y2="18" />
    </svg>
  );
}

/* بازیکنان */
export function UsersIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

/* گیم‌پد (شروع بازی) */
export function GamepadIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M6 12h4" />
      <path d="M8 10v4" />
      <path d="M15 13h.01" />
      <path d="M18 11h.01" />
      <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.7 7A3 3 0 0 0 5 19c.71 0 1.39-.25 1.93-.7L8.5 17h7l1.57 1.3c.54.45 1.22.7 1.93.7a3 3 0 0 0 2.998-3.41l-.7-7A4 4 0 0 0 17.32 5z" />
    </svg>
  );
}

/* بسته / فروشگاه */
export function PackageIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <path d="M3.3 7 12 12l8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}

/* پیوست فایل */
export function PaperclipIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

/* ارسال */
export function SendIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="m22 2-7 20-4-9-9-4z" />
      <path d="M22 2 11 13" />
    </svg>
  );
}

/* ساعت */
export function ClockIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <circle cx="12" cy="12" r="9" />
      <polyline points="12 7 12 12 15.5 14" />
    </svg>
  );
}

/* چرخان بارگذاری */
export function SpinnerIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" {...props}>
      <path d="M21 12a9 9 0 1 1-6.2-8.56" strokeLinecap="round" />
    </svg>
  );
}

/* ستاره */
export function StarIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" {...props}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

/* سپر امنیت */
export function ShieldIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
      <polyline points="9 11.5 11 13.5 15 9.5" />
    </svg>
  );
}

/* فلش چپ (در RTL به جلو) */
export function ArrowLeftIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  );
}

/* منو */
export function MenuIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

/* بستن */
export function CloseIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

/* ویرایش/مدیریت */
export function SettingsIcon({ className = "", ...props }: IconProps) {
  return (
    <svg className={className} {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
