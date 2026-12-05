import type { Metadata } from "next";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = { title: "قوانین و حریم خصوصی" };

const sections = [
  {
    title: "۱. پذیرش قوانین",
    body: "با استفاده از آرمان وب، شما موافقت خود را با رعایت شرایط و قوانین این پلتفرم اعلام می‌دارید. اگر با این قوانین موافق نیستید، لطفاً از خدمات ما استفاده نکنید.",
  },
  {
    title: "۲. حساب کاربری",
    body: "شما مسئول حفظ محرمانگی اطلاعات حساب خود هستید. هرگونه فعالیت انجام‌شده از طریق حساب شما بر عهده خودتان است. در صورت مشاهده فعالیت مشکوک، سریعاً ما را مطلع کنید.",
  },
  {
    title: "۳. حریم خصوصی",
    body: "ما به حریم خصوصی شما احترام می‌گذاریم. اطلاعات شخصی شما (نام، ایمیل، شماره موبایل) تنها برای ارائه خدمات و بهبود تجربه کاربری جمع‌آوری می‌شود و هرگز به اشخاص ثالث فروخته نمی‌شود.",
  },
  {
    title: "۴. امنیت داده‌ها",
    body: "رمزهای عبور با الگوریتم bcrypt هش می‌شوند و نشست‌ها با JWT مدیریت می‌شوند. ما از کوکی‌های امن (httpOnly) و محافظت CSRF برای حفاظت از حساب شما استفاده می‌کنیم.",
  },
  {
    title: "۵. کوکی‌ها",
    body: "از کوکی‌های ضروری برای ورود و نگهداری نشست استفاده می‌کنیم. این کوکی‌ها برای عملکرد صحیح سایت لازم هستند و قابل غیرفعال‌سازی نیستند.",
  },
  {
    title: "۶. تغییرات قوانین",
    body: "ممکن است هر از چند گاهی این قوانین را به‌روزرسانی کنیم. نسخه به‌روز همیشه در همین صفحه در دسترس خواهد بود. ادامه استفاده از سایت به معنای پذیرش تغییرات است.",
  },
  {
    title: "۷. پشتیبانی",
    body: "برای هرگونه سوال، نظر یا گزارش مشکل درباره قوانین یا حریم خصوصی، به بخش تیکت در داشبورد مراجعه فرمایید.",
  },
];

export default function LegalPage() {
  return (
    <div className="mx-auto max-w-3xl px-4">
      <Reveal className="text-center">
        <h1 className="text-3xl font-black sm:text-5xl">
          قوانین و <span className="text-gradient">حریم خصوصی</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          آخرین به‌روزرسانی: ۱۴۰۴
        </p>
      </Reveal>

      <div className="mt-12 space-y-4">
        {sections.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.04}>
            <div className="glass rounded-3xl p-6">
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="mt-3 text-sm leading-8 text-muted-foreground">
                {s.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  );
}