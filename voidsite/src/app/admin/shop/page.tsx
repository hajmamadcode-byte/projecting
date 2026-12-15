import type { Metadata } from "next";
import { ProductsCrud } from "@/components/admin/products-crud";

export const metadata: Metadata = { title: "مدیریت فروشگاه" };

export default function AdminShopPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <h1 className="text-2xl font-black">
        مدیریت <span className="text-gradient">فروشگاه</span>
      </h1>
      <p className="mb-6 mt-2 text-sm text-muted-foreground">
        محصولات را با تصویر، قیمت تومان و لینک خرید مستقیم مدیریت کنید.
      </p>
      <ProductsCrud />
    </div>
  );
}
