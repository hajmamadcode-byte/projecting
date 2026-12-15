import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatToman } from "@/lib/utils";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { PackageIcon, ArrowLeftIcon } from "@/components/icons";

export const metadata: Metadata = { title: "فروشگاه" };
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await prisma.product
    .findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    })
    .catch(() => []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-black sm:text-5xl">
          فروشگاه <span className="text-gradient">وید استار</span>
        </h1>
        <p className="mt-5 text-muted-foreground">
          رنک‌ها و آیتم‌های ویژه سرور؛ محصول را انتخاب کنید و با کلیک روی «خرید» پرداخت کنید.
        </p>
      </Reveal>

      {products.length === 0 ? (
        <Reveal className="glass mx-auto mt-12 max-w-xl rounded-3xl p-10 text-center text-sm text-muted-foreground">
          در حال حاضر محصولی در فروشگاه فعال نیست. به‌زودی محصولات جدید اضافه می‌شود.
        </Reveal>
      ) : (
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <div className="group glass flex h-full flex-col overflow-hidden rounded-3xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/40">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt={p.name} className="h-44 w-full object-cover" />
                ) : (
                  <div className="grid h-44 place-items-center bg-gradient-to-br from-primary/25 to-accent/10 text-primary">
                    <PackageIcon className="h-12 w-12" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <h2 className="text-lg font-bold">{p.name}</h2>
                  {p.description && (
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{p.description}</p>
                  )}
                  <div className="mt-auto pt-5">
                    <p className="text-base font-black text-gold">{formatToman(p.price)}</p>
                    <a href={p.purchaseUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block">
                      <Button className="w-full">
                        خرید مستقیم
                        <ArrowLeftIcon className="h-4 w-4" />
                      </Button>
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
