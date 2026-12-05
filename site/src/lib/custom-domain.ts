import { prisma } from "@/lib/prisma";
import { normalizeDomain } from "@/lib/security";

/** True when the domain is already registered by any page or project. */
export async function domainTaken(domain: string): Promise<boolean> {
  const d = normalizeDomain(domain);
  if (!d) return false;
  const page = await prisma.hostedPage.findUnique({ where: { customDomain: d } });
  if (page) return true;
  const project = await prisma.siteProject.findUnique({ where: { customDomain: d } });
  return Boolean(project);
}