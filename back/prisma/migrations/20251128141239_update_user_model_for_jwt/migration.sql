-- AlterTable
ALTER TABLE `users` ALTER COLUMN `nomComplet` DROP DEFAULT,
    ALTER COLUMN `password` DROP DEFAULT,
    ALTER COLUMN `updatedAt` DROP DEFAULT,
    ALTER COLUMN `zoneLivraison` DROP DEFAULT;
