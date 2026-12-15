"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatToman } from "@/lib/utils";
import { SpinnerIcon, CheckIcon, PackageIcon } from "@/components/icons";

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  purchaseUrl: string;
  active: boolean;
  sortOrder: number;
};

const emptyForm = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  purchaseUrl: "",
  active: true,
  sortOrder: "0",
};

export function ProductsCrud() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [okMsg, setOkMsg] = useState("");

  async function load() {
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json().catch(() => ({}));
      if (res.ok) setProducts(data.products ?? []);
      else setError(data.error ?? "خطا در دریافت محصولات.");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  function startEdit(p: Product) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      imageUrl: p.imageUrl,
      purchaseUrl: p.purchaseUrl,
      active: p.active,
      sortOrder: String(p.sortOrder),
    });
    setError("");
    setOkMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setOkMsg("");
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        imageUrl: form.imageUrl.trim(),
        purchaseUrl: form.purchaseUrl.trim(),
        active: form.active,
        sortOrder: Number(form.sortOrder || 0),
      };
      const url = editingId ? `/api/admin/products?id=${editingId}` : "/api/admin/products";
      const res = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "ذخیره محصول ناموفق بود.");
        return;
      }
      setOkMsg(editingId ? "محصول به‌روزرسانی شد." : "محصول اضافه شد.");
      resetForm();
      await load();
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!confirm("این محصول حذف شود؟")) return;
    const res = await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) setError(data.error ?? "حذف ناموفق بود.");
    else await load();
  }

  const field = (label: string, node: React.ReactNode) => (
    <div>
      <Label>{label}</Label>
      {node}
    </div>
  );

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="glass rounded-4xl p-6 sm:p-7">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <PackageIcon className="h-5 w-5 text-primary" />
          {editingId ? "ویرایش محصول" : "افزودن محصول جدید"}
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {field("نام محصول *", (
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="مثلاً رنک VIP یک‌ماهه" required />
          ))}
          {field("قیمت (تومان) *", (
            <Input dir="ltr" inputMode="numeric" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="250000" required />
          ))}
          {field("لینک تصویر محصول", (
            <Input dir="ltr" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
          ))}
          {field("لینک مستقیم خرید *", (
            <Input dir="ltr" value={form.purchaseUrl} onChange={(e) => setForm({ ...form, purchaseUrl: e.target.value })} placeholder="https://pay.example.com/..." required />
          ))}
          {field("ترتیب نمایش", (
            <Input dir="ltr" inputMode="numeric" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} placeholder="0" />
          ))}
          <div>
            <Label>وضعیت نمایش</Label>
            <label className="flex h-12 items-center gap-2 rounded-2xl border border-border bg-card/60 px-4 text-sm">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              محصول در فروشگاه نمایش داده شود
            </label>
          </div>
        </div>

        <div className="mt-4">
          <Label>توضیحات محصول</Label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            placeholder="ویژگی‌های محصول، مدت رنک، مزایا و..."
            className="w-full rounded-2xl border border-border bg-background/50 p-3 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none"
          />
        </div>

        {error && <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>}
        {okMsg && <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">{okMsg}</p>}

        <div className="mt-5 flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? <SpinnerIcon className="h-5 w-5 animate-spin" /> : <CheckIcon className="h-5 w-5" />}
            {editingId ? "ذخیره تغییرات" : "افزودن محصول"}
          </Button>
          {editingId && (
            <Button type="button" variant="outline" onClick={resetForm}>
              لغو ویرایش
            </Button>
          )}
        </div>
      </form>

      <div className="glass overflow-hidden rounded-4xl">
        <h2 className="border-b border-border/60 px-6 py-4 font-bold">همه محصولات ({products.length})</h2>
        {loading ? (
          <div className="grid place-items-center py-14 text-muted-foreground">
            <SpinnerIcon className="h-7 w-7 animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">هنوز محصولی اضافه نشده است.</p>
        ) : (
          <ul className="divide-y divide-border/50">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt={p.name} className="h-12 w-16 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="grid h-12 w-16 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary">
                    <PackageIcon className="h-5 w-5" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatToman(p.price)} • {p.active ? "فعال" : "غیرفعال"} • ترتیب {p.sortOrder.toLocaleString("fa-IR")}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="outline" size="sm" onClick={() => startEdit(p)}>ویرایش</Button>
                  <Button variant="danger" size="sm" onClick={() => remove(p.id)}>حذف</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
