"use client";

import Image from "next/image";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
  src?: string;
}

/** لوگوی واقعی وید استار — از فایل /public/logo.svg یا URL سفارشی (Client Component) */
export function Logo({ className = "", width = 40, height = 40, alt = "وید استار امسی", src = "/logo.svg" }: LogoProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority
      unoptimized
    />
  );
}
