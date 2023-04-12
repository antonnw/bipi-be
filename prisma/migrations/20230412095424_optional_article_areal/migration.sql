-- DropForeignKey
ALTER TABLE `bp_article` DROP FOREIGN KEY `bp_article_category_id_fkey`;

-- DropForeignKey
ALTER TABLE `bp_article` DROP FOREIGN KEY `bp_article_city_id_fkey`;

-- DropForeignKey
ALTER TABLE `bp_article` DROP FOREIGN KEY `bp_article_country_id_fkey`;

-- AlterTable
ALTER TABLE `bp_article` MODIFY `country_id` VARCHAR(50) NULL,
    MODIFY `city_id` VARCHAR(50) NULL,
    MODIFY `category_id` VARCHAR(50) NULL;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_country`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_city_id_fkey` FOREIGN KEY (`city_id`) REFERENCES `bp_city`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `bp_category`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
