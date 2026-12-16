import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="glass max-w-md rounded-4xl p-10 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-primary to-accent text-white">
          <Logo width={64} height={64} className="drop-shadow-sm" />
        </span>
        <h1 className="mt-5 text-3xl font-black">۴۰۴</h1>
        <p className="mt-2 text-sm text-muted-foreground">صفحه مورد نظر یافت نشد.</p>
        <Link href="/" className="mt-6 inline-block">
          <Button>بازگشت به خانه</Button>
        </Link>
      </div>
    </div>
  );
}
