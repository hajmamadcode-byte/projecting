/** تشخیص وجود ویدیو در محتوا (HTML/فایل‌ها) */
const VIDEO_PATTERNS: RegExp[] = [
  /<video[\s>]/i,
  /<source[^>]+type\s*=\s*["']?video/i,
  /\.mp4(\?|#|["')\s]|$)/i,
  /\.webm(\?|#|["')\s]|$)/i,
  /\.ogv(\?|#|["')\s]|$)/i,
  /\.mov(\?|#|["')\s]|$)/i,
  /\.m4v(\?|#|["')\s]|$)/i,
  /\.m3u8(\?|#|["')\s]|$)/i,
  /(?:youtube\.com|youtu\.be|player\.vimeo\.com|vimeo\.com|aparat\.com)/i,
  /<iframe[^>]+(?:youtube|vimeo|aparat)/i,
];

/** آیا متن شامل ویدیو است؟ */
export function containsVideo(text: string): boolean {
  if (!text) return false;
  return VIDEO_PATTERNS.some((re) => re.test(text));
}