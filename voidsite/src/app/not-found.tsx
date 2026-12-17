import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4">
      <div className="glass max-w-md rounded-4xl p-10 text-center">
        <Logo width={80} height={80} className="drop-shadow-sm mx-auto" />
        <h1 className="mt-5 text-3xl font-black">۴۰۴</h1>
        <p className="mt-2 text-sm text-muted-foreground">صفحه مورد نظر یافت نشد.</p>
        <Link href="/" className="mt-6 inline-block">
          <Button>بازگشت به خانه</Button>
        </Link>
      </div>
    </div>
  );
}
