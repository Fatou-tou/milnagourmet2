/*
  Warnings:

  - You are about to drop the column `email` on the `users` table. All the data in the column will be lost.
  - You are about to drop the `about` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `company_missions` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `company_statistics` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `company_values` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[telephone]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `motDePasse` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `company_missions` DROP FOREIGN KEY `company_missions_aProposId_fkey`;

-- DropForeignKey
ALTER TABLE `company_statistics` DROP FOREIGN KEY `company_statistics_aProposId_fkey`;

-- DropForeignKey
ALTER TABLE `company_values` DROP FOREIGN KEY `company_values_aProposId_fkey`;

-- DropIndex
DROP INDEX `users_email_key` ON `users`;

-- AlterTable
ALTER TABLE `users` DROP COLUMN `email`,
    ADD COLUMN `deliveryZoneId` INTEGER NULL,
    ADD COLUMN `motDePasse` VARCHAR(191) NOT NULL;

-- DropTable
DROP TABLE `about`;

-- DropTable
DROP TABLE `company_missions`;

-- DropTable
DROP TABLE `company_statistics`;

-- DropTable
DROP TABLE `company_values`;

-- CreateTable
CREATE TABLE `hero_section` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `titre` VARCHAR(191) NOT NULL,
    `sousTitre` TEXT NOT NULL,
    `badge` VARCHAR(191) NOT NULL,
    `modifieLe` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hero_features` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `heroId` INTEGER NOT NULL,
    `titre` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `ordre` INTEGER NOT NULL DEFAULT 0,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `catalog_section` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `titre` VARCHAR(191) NOT NULL,
    `description` TEXT NOT NULL,
    `titreCreation` VARCHAR(191) NOT NULL,
    `descriptionCreation` TEXT NOT NULL,
    `boutonCreation` VARCHAR(191) NOT NULL,
    `messageVide` VARCHAR(191) NOT NULL,
    `messageVideSecondaire` VARCHAR(191) NOT NULL,
    `modifieLe` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `navigation` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nom` VARCHAR(191) NOT NULL,
    `href` VARCHAR(191) NOT NULL,
    `ordre` INTEGER NOT NULL DEFAULT 0,
    `active` BOOLEAN NOT NULL DEFAULT true,
    `modifieLe` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `users_telephone_key` ON `users`(`telephone`);

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_deliveryZoneId_fkey` FOREIGN KEY (`deliveryZoneId`) REFERENCES `delivery_zones`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hero_features` ADD CONSTRAINT `hero_features_heroId_fkey` FOREIGN KEY (`heroId`) REFERENCES `hero_section`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
