-- Required-document type and covered years for each source document.
ALTER TABLE "Document" ADD COLUMN "type" TEXT;
ALTER TABLE "Document" ADD COLUMN "years" TEXT;

-- Fill them in for the seeded Badar documents.
UPDATE "Document" SET "type" = 'strategy', "years" = '2025,2026,2027' WHERE "key" = 'd01' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'budget', "years" = '2026' WHERE "key" = 'd02' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'audit', "years" = '2023,2024,2025' WHERE "key" = 'd03' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'services', "years" = NULL WHERE "key" = 'd04' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'periodic', "years" = '2026' WHERE "key" = 'd05' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'affiliates', "years" = '2026' WHERE "key" = 'd06' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'structure', "years" = NULL WHERE "key" = 'd07' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'policies', "years" = NULL WHERE "key" = 'd08' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'campaigns', "years" = '2026' WHERE "key" = 'd09' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'donors', "years" = '2026' WHERE "key" = 'd10' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'annual', "years" = '2024,2025' WHERE "key" = 'd11' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
UPDATE "Document" SET "type" = 'agreements', "years" = '2026' WHERE "key" = 'd12' AND "organizationId" IN (SELECT "id" FROM "Organization" WHERE "name" = 'جمعية بدار لتنمية الشباب');
