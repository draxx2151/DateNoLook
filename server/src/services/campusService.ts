import type { PrismaClient } from "@prisma/client";
import { AppError } from "../errors/appError.js";

export interface PublicCampusView {
  id: string;
  code: string;
  slug: string;
  name: string;
  shortName: string;
  city: string;
  allowedDomains: string[];
}

export async function listPublicCampuses(
  prisma: PrismaClient
): Promise<PublicCampusView[]> {
  const campuses = await prisma.campus.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    select: {
      id: true,
      code: true,
      slug: true,
      name: true,
      shortName: true,
      city: true,
      emailDomains: {
        where: { isActive: true },
        select: { domain: true },
      },
    },
  });

  return campuses.map((c) => ({
    id: c.id,
    code: c.code,
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    allowedDomains: c.emailDomains.map((d) => d.domain),
  }));
}

export async function getPublicCampusByCode(
  prisma: PrismaClient,
  code: string
): Promise<PublicCampusView> {
  const normalizedCode = code.trim().toUpperCase();
  const campus = await prisma.campus.findFirst({
    where: { code: normalizedCode, isActive: true },
    select: {
      id: true,
      code: true,
      slug: true,
      name: true,
      shortName: true,
      city: true,
      emailDomains: {
        where: { isActive: true },
        select: { domain: true },
      },
    },
  });

  if (!campus) {
    throw new AppError(
      404,
      "INVALID_CAMPUS_CODE",
      `Campus code '${normalizedCode}' was not found or is inactive.`
    );
  }

  return {
    id: campus.id,
    code: campus.code,
    slug: campus.slug,
    name: campus.name,
    shortName: campus.shortName,
    city: campus.city,
    allowedDomains: campus.emailDomains.map((d) => d.domain),
  };
}
