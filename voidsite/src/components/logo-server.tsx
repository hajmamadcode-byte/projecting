interface LogoProps {
  className?: string;
  width?: number;
  height?: number;
  alt?: string;
  src?: string;
}

/** نسخه Server Component لوگو — برای استفاده در Server Components مثل Footer و NotFound */
export function LogoServer({ className = "", width = 40, height = 40, alt = "وید استار امسی", src = "/logo.svg" }: LogoProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      loading="eager"
      decoding="async"
    />
  );
}
