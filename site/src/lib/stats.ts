import { prisma } from "@/lib/prisma";

/** تعداد کاربران فعال در ۳۰ روز گذشته (بسیار بروز است). */
export async function getActiveUsers() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  return prisma.user.count({
    where: {
      lastSeen: { gte: thirtyDaysAgo },
      banned: false,
    },
  });
}

/** میانگین ریاضیاتی tous ratingها + تعداد امتیازدهندگان. */
export async function getRatingStats() {
  const agg = await prisma.rating.aggregate({
    _avg: { stars: true },
    _count: { stars: true },
  });
  const average = agg._avg.stars ?? 0;
  const count = agg._count.stars ?? 0;
  return { average: Math.round(average * 10) / 10, count };
}

/** بازبینی‌های تاییدشده برای نمایش عمومی. */
export async function getApprovedReviews() {
  return prisma.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
    take: 12,
    include: { user: { select: { name: true } } },
  });
}

/** همه بازبینی‌ها برای پنل مدیریت. */
export async function getAllReviews() {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true, email: true } } },
  });
}

/** تعداد صفحات و پروژه‌های منتشرشده (بدون مسدودشده). */
export async function getPublishedCount() {
  const [pages, projects] = await Promise.all([
    prisma.hostedPage.count({ where: { blocked: false } }),
    prisma.siteProject.count({ where: { blocked: false } }),
  ]);
  return pages + projects;
}