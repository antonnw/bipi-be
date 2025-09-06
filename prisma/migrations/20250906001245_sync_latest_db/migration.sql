/*
  Warnings:

  - You are about to drop the `_ArticleToTag` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `bp_Itinerary` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `_ArticleToTag` DROP FOREIGN KEY `_ArticleToTag_A_fkey`;

-- DropForeignKey
ALTER TABLE `_ArticleToTag` DROP FOREIGN KEY `_ArticleToTag_B_fkey`;

-- DropForeignKey
ALTER TABLE `bp_Itinerary` DROP FOREIGN KEY `bp_Itinerary_user_id_fkey`;

-- DropForeignKey
ALTER TABLE `bp_itinerary_statistic` DROP FOREIGN KEY `bp_itinerary_statistic_itinerary_id_fkey`;

-- DropForeignKey
ALTER TABLE `bp_itinerary_trip` DROP FOREIGN KEY `bp_itinerary_trip_itinerary_id_fkey`;

-- DropTable
DROP TABLE `_ArticleToTag`;

-- DropTable
DROP TABLE `bp_Itinerary`;

-- CreateTable
CREATE TABLE `bp_itinerary` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `code` VARCHAR(100) NULL,
    `start_date` DATETIME(3) NOT NULL,
    `end_date` DATETIME(3) NOT NULL,
    `destination_country` VARCHAR(50) NULL,
    `color` VARCHAR(50) NULL,
    `budget` VARCHAR(50) NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(50) NULL,
    `updated_at` DATETIME(3) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,
    `thumbnail` LONGTEXT NULL,
    `total_bookmarks` INTEGER NOT NULL DEFAULT 0,
    `total_comments` INTEGER NOT NULL DEFAULT 0,
    `total_likes` INTEGER NOT NULL DEFAULT 0,
    `total_views` INTEGER NOT NULL DEFAULT 0,

    INDEX `bp_Itinerary_user_id_fkey`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_articletotag` (
    `A` VARCHAR(50) NOT NULL,
    `B` VARCHAR(50) NOT NULL,

    UNIQUE INDEX `_articletotag_AB_unique`(`A`, `B`),
    INDEX `_articletotag_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bp_itinerary_trip` ADD CONSTRAINT `bp_itinerary_trip_itinerary_id_fkey` FOREIGN KEY (`itinerary_id`) REFERENCES `bp_itinerary`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_itinerary_statistic` ADD CONSTRAINT `bp_itinerary_statistic_itinerary_id_fkey` FOREIGN KEY (`itinerary_id`) REFERENCES `bp_itinerary`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_itinerary` ADD CONSTRAINT `bp_Itinerary_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_articletotag` ADD CONSTRAINT `_articletotag_A_fkey` FOREIGN KEY (`A`) REFERENCES `bp_article`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_articletotag` ADD CONSTRAINT `_articletotag_B_fkey` FOREIGN KEY (`B`) REFERENCES `bp_tag`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
