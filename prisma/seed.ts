import { PrismaClient } from "@prisma/client";
import { getSeededBuildings } from "../src/lib/seedData";

const prisma = new PrismaClient();

async function main() {
  const seeded = getSeededBuildings();
  console.log(`Seeding ${seeded.length} Git City developer buildings...`);

  for (const b of seeded) {
    await prisma.developerBuilding.upsert({
      where: { username: b.username },
      update: {
        name: b.name,
        avatarUrl: b.avatarUrl,
        bio: b.bio,
        totalContributions: b.totalContributions,
        publicRepos: b.publicRepos,
        totalStars: b.totalStars,
        followers: b.followers,
        topLanguage: b.topLanguage,
        languageColor: b.languageColor,
        buildingHeight: b.buildingHeight,
        buildingWidth: b.buildingWidth,
        buildingTier: b.buildingTier,
        lastPulseAt: b.lastPulseAt ? new Date(b.lastPulseAt) : null,
        activeRepo: b.activeRepo,
        activeLanguage: b.activeLanguage,
      },
      create: {
        githubId: b.githubId,
        username: b.username,
        name: b.name,
        avatarUrl: b.avatarUrl,
        bio: b.bio,
        totalContributions: b.totalContributions,
        publicRepos: b.publicRepos,
        totalStars: b.totalStars,
        followers: b.followers,
        topLanguage: b.topLanguage,
        languageColor: b.languageColor,
        gridX: b.gridX,
        gridZ: b.gridZ,
        buildingHeight: b.buildingHeight,
        buildingWidth: b.buildingWidth,
        buildingTier: b.buildingTier,
        lastPulseAt: b.lastPulseAt ? new Date(b.lastPulseAt) : null,
        activeRepo: b.activeRepo,
        activeLanguage: b.activeLanguage,
      },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Failed to seed database:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
