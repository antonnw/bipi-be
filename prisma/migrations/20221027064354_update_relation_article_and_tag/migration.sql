/*
  Warnings:

  - You are about to drop the `bp_article_tag` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `bp_article_tag` DROP FOREIGN KEY `bp_article_tag_article_id_fkey`;

-- DropForeignKey
ALTER TABLE `bp_article_tag` DROP FOREIGN KEY `bp_article_tag_tag_id_fkey`;

-- DropTable
DROP TABLE `bp_article_tag`;

-- CreateTable
CREATE TABLE `_ArticleToTag` (
    `A` VARCHAR(50) NOT NULL,
    `B` VARCHAR(50) NOT NULL,

    UNIQUE INDEX `_ArticleToTag_AB_unique`(`A`, `B`),
    INDEX `_ArticleToTag_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_ArticleToTag` ADD CONSTRAINT `_ArticleToTag_A_fkey` FOREIGN KEY (`A`) REFERENCES `bp_article`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ArticleToTag` ADD CONSTRAINT `_ArticleToTag_B_fkey` FOREIGN KEY (`B`) REFERENCES `bp_tag`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
