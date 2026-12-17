/**
 * Seeds the first organisation, جمعية بدار لتنمية الشباب, with its 12 source documents and the
 * OSI forms filled from them (every value carries its document and page).
 * Idempotent: does nothing if Badar already exists. Runs on every Vercel build.
 * If SEED_OWNER_EMAIL is set, that user (created if missing, with SEED_OWNER_PASSWORD) becomes Badar's owner.
 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

type Seed = {
  org: { name: string; short?: string; city?: string };
  docs: Record<string, { t: string; cat?: string; type?: string; years?: string; pages?: number | null; yp?: string; url?: string; o?: number }>;
  forms: Record<string, Prisma.InputJsonValue>;
};

async function main() {
  const seed: Seed = JSON.parse(readFileSync(join(__dirname, "seed", "badar.json"), "utf8"));
  let org = await db.organization.findFirst({ where: { name: seed.org.name } });
  if (!org) {
    org = await db.organization.create({
      data: {
        name: seed.org.name,
        short: seed.org.short,
        city: "جازان، المملكة العربية السعودية",
        field: "تنمية الشباب: القيادة والمبادرة الشبابية",
        license: "1022",
        founded: "29/05/2017",
        fiscalYear: "من 1 يناير إلى 31 ديسمبر",
        planPeriod: "2025 – 2027",
        documents: {
          create: Object.entries(seed.docs).map(([key, d]) => ({
            key,
            title: d.t,
            category: d.cat ?? null,
            type: d.type ?? null,
            years: d.years || null,
            pages: d.pages ?? null,
            yearPages: d.yp || null,
            url: d.url ?? null,
            sort: d.o ?? 0,
          })),
        },
        forms: { create: Object.entries(seed.forms).map(([code, data]) => ({ code, data })) },
      },
    });
    console.log("Seeded organisation:", org.name);
  }

  const email = process.env.SEED_OWNER_EMAIL?.toLowerCase().trim();
  if (email) {
    let user = await db.user.findUnique({ where: { email } });
    if (!user) {
      const password = process.env.SEED_OWNER_PASSWORD;
      if (!password || password.length < 8) {
        console.warn("SEED_OWNER_PASSWORD missing or shorter than 8 characters: owner not created.");
        return;
      }
      user = await db.user.create({
        data: { email, name: process.env.SEED_OWNER_NAME || email.split("@")[0], passwordHash: await bcrypt.hash(password, 10) },
      });
      console.log("Created owner account:", email);
    }
    await db.membership.upsert({
      where: { organizationId_userId: { organizationId: org.id, userId: user.id } },
      update: { role: "OWNER" },
      create: { organizationId: org.id, userId: user.id, role: "OWNER" },
    });
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
