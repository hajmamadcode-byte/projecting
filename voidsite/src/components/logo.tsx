"use client";

import Image from "next/image";

interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
}

/** لوگوی واقعی وید استار — از فایل /public/logo.svg */
export function Logo({ className = "", width = 40, height = 40, alt = "وید استار امسی" }: LogoProps) {
  return (
    <Image
      src="/logo.svg"
      alt={alt}
      width={width}
      height={height}
      className={className}
      priority
      unoptimized
    />
  );
}
