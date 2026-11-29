// اسکریپت seed — ساخت کاربران نمونه
// اجرا: node prisma/seed.mjs
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin12345", 12);

  const users = [
    {
      name: "مدیر آرمان وب",
      email: "admin@arman.web",
      phone: "09120000000",
      passwordHash,
      role: "admin",
      bio: "بنیان‌گذار و مدیر محصول آرمان وب",
    },
    {
      name: "سارا محمدی",
      email: "sara@example.com",
      phone: "09121111111",
      passwordHash: await bcrypt.hash("Sara12345", 12),
      role: "user",
      bio: "توسعه‌دهنده فرانت‌اند و عاشق دیزاین",
    },
  ];

  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      console.log(`↷ کاربر موجود است: ${u.email}`);
      continue;
    }
    await prisma.user.create({ data: u });
    console.log(`✓ کاربر ساخته شد: ${u.email} (رمز: ${u.role === "admin" ? "Admin12345" : "Sara12345"})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });