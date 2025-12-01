/*
  Warnings:

  - The primary key for the `users` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `bloque` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `creeLe` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `deliveryZoneId` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `modifieLe` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `motDePasse` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `nom` on the `users` table. All the data in the column will be lost.
  - You are about to alter the column `role` on the `users` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(2))` to `VarChar(191)`.
  - Added the required column `nomComplet` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `users` table without a default value. This is not possible if the table is not empty.
  - Added the required column `zoneLivraison` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `orders` DROP FOREIGN KEY `orders_utilisateurId_fkey`;

-- DropForeignKey
ALTER TABLE `users` DROP FOREIGN KEY `users_deliveryZoneId_fkey`;

-- DropIndex
DROP INDEX `orders_utilisateurId_fkey` ON `orders`;

-- DropIndex
DROP INDEX `users_deliveryZoneId_fkey` ON `users`;

-- AlterTable
ALTER TABLE `orders` MODIFY `utilisateurId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `users` DROP PRIMARY KEY,
    DROP COLUMN `bloque`,
    DROP COLUMN `creeLe`,
    DROP COLUMN `deliveryZoneId`,
    DROP COLUMN `modifieLe`,
    DROP COLUMN `motDePasse`,
    DROP COLUMN `nom`,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `nomComplet` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `password` VARCHAR(191) NOT NULL DEFAULT '',
    ADD COLUMN `tokenVersion` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `zoneLivraison` VARCHAR(191) NOT NULL DEFAULT '',
    MODIFY `id` VARCHAR(191) NOT NULL,
    MODIFY `role` VARCHAR(191) NULL DEFAULT 'USER',
    ADD PRIMARY KEY (`id`);

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_utilisateurId_fkey` FOREIGN KEY (`utilisateurId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Mettre à jour les utilisateurs existants avec des valeurs par défaut
UPDATE `users` SET
  `nomComplet` = COALESCE(`nomComplet`, 'Utilisateur'),
  `zoneLivraison` = COALESCE(`zoneLivraison`, 'Dakar Centre'),
  `password` = COALESCE(`password`, '$2b$10$dummy.hash.for.existing.users'),
  `role` = COALESCE(`role`, 'USER');
