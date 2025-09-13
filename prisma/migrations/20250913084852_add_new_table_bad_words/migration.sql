-- AlterTable
ALTER TABLE `bp_chat_message` ADD COLUMN `raw_message` VARCHAR(50) NULL;

-- CreateTable
CREATE TABLE `bp_banned_words` (
    `id` VARCHAR(50) NOT NULL,
    `word` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_by` VARCHAR(50) NOT NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,
    `deleted_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
