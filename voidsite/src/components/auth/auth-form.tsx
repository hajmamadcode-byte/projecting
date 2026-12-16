"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { SpinnerIcon, CheckIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { SiteSettings } from "@/lib/settings";

interface AuthFormProps {
  mode: "login" | "register";
  settings: SiteSettings;
}

export function AuthForm({ mode, settings }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMethod, setLoginMethod] = useState<"password" | "minecraft-code">("password");
  const [minecraftCode, setMinecraftCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const logoSrc = settings?.logo_url || "/logo.svg";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url = isRegister ? "/api/auth/register" : loginMethod === "minecraft-code" ? "/api/auth/minecraft" : "/api/auth/login";
      const payload = isRegister ? { username, email: email || undefined, password } : loginMethod === "minecraft-code" ? { code: minecraftCode } : { username, password };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "خطایی رخ داد؛ دوباره تلاش کنید.");
        return;
      }
      if (isRegister) {
        router.push("/panel");
      } else {
        router.push(data.role === "admin" ? "/admin" : "/panel");
      }
      router.refresh();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md px-4">
      <div className="glass glow-primary rounded-4xl p-7 sm:p-8">
        <div className="text-center">
          <Logo src={logoSrc} width={56} height={56} className="drop-shadow-sm mx-auto" />
          <h1 className="mt-4 text-2xl font-black">
            {isRegister ? "ساخت حساب در وید استار" : "ورود به وید استار"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isRegister
              ? "با نام کاربری ماینکرفت خودتان ثبت‌نام کنید."
              : "با نام کاربری ماینکرفت خودتان وارد شوید."}
          </p>
        </div>

        <form onSubmit={submit} className="mt-7 space-y-4">
          {!isRegister && (
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-background/50 p-1">
              <button type="button" onClick={() => { setLoginMethod("password"); setError(""); }} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${loginMethod === "password" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"}`}>ورود با رمز سایت</button>
              <button type="button" onClick={() => { setLoginMethod("minecraft-code"); setError(""); }} className={`rounded-lg px-3 py-2 text-xs font-bold transition ${loginMethod === "minecraft-code" ? "bg-primary text-white" : "text-muted-foreground hover:text-foreground"}`}>ورود با حساب بازی</button>
            </div>
          )}

          {(isRegister || loginMethod === "password") && <div>
            <Label htmlFor="username">نام کاربری ماینکرفت</Label>
            <Input
              id="username"
              dir="ltr"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Steve_2024"
              required
              autoComplete="username"
            />
            {isRegister && (
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                ۳ تا ۱۶ کاراکتر؛ فقط حروف انگلیسی، عدد و _ (دقیقاً مثل نام داخل بازی)
              </p>
            )}
          </div>}

          {isRegister && (
            <div>
              <Label htmlFor="email">ایمیل (اختیاری)</Label>
              <Input
                id="email"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
          )}

          {!isRegister && loginMethod === "minecraft-code" ? (
            <div>
              <Label htmlFor="minecraft-code">کد یک‌بارمصرف داخل بازی</Label>
              <Input id="minecraft-code" dir="ltr" inputMode="numeric" maxLength={8} value={minecraftCode} onChange={(e) => setMinecraftCode(e.target.value.replace(/\D/g, "").slice(0, 8))} placeholder="12345678" required />
              <p className="mt-2 text-xs leading-6 text-muted-foreground">در Lobby وارد سرور شو، با AuthMe لاگین کن و دستور <code dir="ltr">/mineweblink code</code> را اجرا کن. کد نمایش‌داده‌شده را اینجا وارد کن.</p>
            </div>
          ) : <div>
            <Label htmlFor="password">رمز عبور</Label>
            <Input
              id="password"
              type="password"
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? "حداقل ۸ کاراکتر" : "رمز عبور"}
              required
              autoComplete={isRegister ? "new-password" : "current-password"}
            />
          </div>}

          {error && (
            <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <CheckIcon className="h-5 w-5" />}
            {isRegister ? "ثبت‌نام و ورود" : "ورود"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          {isRegister ? (
            <>
              حساب دارید؟{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                وارد شوید
              </Link>
            </>
          ) : (
            <>
              حساب ندارید؟{" "}
              <Link href="/register" className="font-medium text-primary hover:underline">
                ثبت‌نام کنید
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
