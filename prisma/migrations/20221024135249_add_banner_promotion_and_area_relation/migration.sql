/*
  Warnings:

  - You are about to drop the column `token_login` on the `bp_user` table. All the data in the column will be lost.
  - Added the required column `country_id` to the `bp_area` table without a default value. This is not possible if the table is not empty.
  - Added the required column `country_id` to the `bp_city` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `bp_area` ADD COLUMN `country_id` VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE `bp_city` ADD COLUMN `country_id` VARCHAR(50) NOT NULL;

-- AlterTable
ALTER TABLE `bp_user` DROP COLUMN `token_login`;

-- CreateTable
CREATE TABLE `bp_banner_promotion` (
    `id` VARCHAR(191) NOT NULL,
    `image` VARCHAR(255) NOT NULL,
    `is_published` BOOLEAN NOT NULL DEFAULT false,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NOT NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bp_city` ADD CONSTRAINT `bp_city_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_area` ADD CONSTRAINT `bp_area_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_city`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
