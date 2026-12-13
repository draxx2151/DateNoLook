import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Development-only campus seed data.
 * NOTE: Demo University (DEMO001 / demo001.edu) is placeholder seed data for local
 * testing only and does not represent real university affiliation or enrollment.
 */
export async function seedDevelopmentCampuses(client: PrismaClient = prisma) {
  const demoCampus = await client.campus.upsert({
    where: { code: "DEMO001" },
    update: {
      name: "Demo University",
      shortName: "Demo Univ",
      slug: "demo-university",
      city: "Localhost, Dev",
      isActive: true,
    },
    create: {
      code: "DEMO001",
      slug: "demo-university",
      name: "Demo University",
      shortName: "Demo Univ",
      city: "Localhost, Dev",
      isActive: true,
    },
  });

  await client.campusEmailDomain.upsert({
    where: { domain: "demo001.edu" },
    update: {
      campusId: demoCampus.id,
      allowsAutoOtp: true,
      isActive: true,
    },
    create: {
      campusId: demoCampus.id,
      domain: "demo001.edu",
      allowsAutoOtp: true,
      isActive: true,
    },
  });

  return demoCampus;
}

const isDirectExecution =
  process.argv[1]?.endsWith("seed.ts") || process.argv[1]?.endsWith("seed.js");

if (isDirectExecution) {
  seedDevelopmentCampuses()
    .then((campus) => {
      console.log(
        `[seed] Upserted development-only campus: ${campus.name} (${campus.code}) -> @demo001.edu`
      );
    })
    .catch((err) => {
      console.error("[seed] Failed to seed campuses:", err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
