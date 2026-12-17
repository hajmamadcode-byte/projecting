"use client";

import Image from "next/image";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
  src?: string;
}

/** لوگوی بهینه وید استار - از فایل /public/logo.svg (SVG ساده 2KB) */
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