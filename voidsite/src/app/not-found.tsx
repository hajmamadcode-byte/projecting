import Link from "next/link";
import { LogoServer as Logo } from "@/components/logo-server";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/settings";

export default async function NotFound() {
  const settings = await getSettings();
  const logoSrc = settings.logo_url || "/logo.svg";

  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="glass max-w-md rounded-4xl p-10 text-center">
        <Logo src={logoSrc} width={80} height={80} className="drop-shadow-sm mx-auto" />
        <h1 className="mt-5 text-3xl font-black">۴۰۴</h1>
        <p className="mt-2 text-sm text-muted-foreground">صفحه مورد نظر یافت نشد.</p>
        <Link href="/" className="mt-6 inline-block">
          <Button>بازگشت به خانه</Button>
        </Link>
      </div>
    </div>
  );
}
