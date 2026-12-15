// ساخت حساب ادمین با رمز عبور کاملاً تصادفی و پیچیده (۳۲ کاراکتر)
// استفاده: ADMIN_USERNAME=MyName npm run admin:create
// رمز فقط یک‌بار در ترمینال نمایش داده می‌شود؛ آن را در جای امن نگه دارید.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

const prisma = new PrismaClient();

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*?";

function strongPassword(length = 32) {
  const bytes = crypto.randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

async function main() {
  const username = process.env.ADMIN_USERNAME || "VoidStarAdmin";
  if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) {
    console.error("ADMIN_USERNAME نامعتبر است (۳ تا ۱۶ کاراکتر: حروف، عدد، _).");
    process.exit(1);
  }
  const password = strongPassword(32);
  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.upsert({
    where: { username },
    update: { passwordHash, role: "admin", banned: false },
    create: { username, passwordHash, role: "admin" },
  });

  console.log("\n=== حساب ادمین وید استار ساخته شد ===");
  console.log("نام کاربری:", user.username);
  console.log("رمز عبور (فقط یک بار نمایش داده می‌شود):", password);
  console.log("آن را در جای امنی نگه دارید.\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
