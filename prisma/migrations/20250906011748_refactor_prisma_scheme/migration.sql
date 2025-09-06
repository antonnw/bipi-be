/*
  Warnings:

  - You are about to drop the column `total_bookmarks` on the `bp_itinerary` table. All the data in the column will be lost.
  - You are about to drop the column `total_comments` on the `bp_itinerary` table. All the data in the column will be lost.
  - You are about to drop the column `total_likes` on the `bp_itinerary` table. All the data in the column will be lost.
  - You are about to drop the column `total_views` on the `bp_itinerary` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `bp_itinerary` DROP COLUMN `total_bookmarks`,
    DROP COLUMN `total_comments`,
    DROP COLUMN `total_likes`,
    DROP COLUMN `total_views`,
    ADD COLUMN `totalBookmarks` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `totalComments` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `totalLikes` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `totalViews` INTEGER NOT NULL DEFAULT 0;
