/*
  Warnings:

  - Added the required column `descPreview` to the `bp_article` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `bp_article` ADD COLUMN `descPreview` VARCHAR(255) NOT NULL;
