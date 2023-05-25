/*
  Warnings:

  - You are about to drop the `bp_article_read` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `bp_article_read` DROP FOREIGN KEY `bp_article_read_article_id_fkey`;

-- DropForeignKey
ALTER TABLE `bp_article_read` DROP FOREIGN KEY `bp_article_read_user_id_fkey`;

-- DropTable
DROP TABLE `bp_article_read`;

-- CreateTable
CREATE TABLE `bp_article_statistic` (
    `id` VARCHAR(50) NOT NULL,
    `article_id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `likes` INTEGER NULL DEFAULT 0,
    `bookmarks` INTEGER NULL DEFAULT 0,
    `views` INTEGER NULL DEFAULT 0,
    `comments` INTEGER NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bp_article_statistic` ADD CONSTRAINT `bp_article_statistic_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `bp_article`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_statistic` ADD CONSTRAINT `bp_article_statistic_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
