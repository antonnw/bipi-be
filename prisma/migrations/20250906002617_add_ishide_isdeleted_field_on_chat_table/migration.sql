-- AlterTable
ALTER TABLE `bp_chat_message` ADD COLUMN `is_deleted` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `is_hidden` BOOLEAN NOT NULL DEFAULT false;
