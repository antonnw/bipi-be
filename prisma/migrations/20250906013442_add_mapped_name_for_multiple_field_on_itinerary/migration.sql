/*
  Warnings:

  - You are about to drop the column `totalBookmarks` on the `bp_itinerary` table. All the data in the column will be lost.
  - You are about to drop the column `totalComments` on the `bp_itinerary` table. All the data in the column will be lost.
  - You are about to drop the column `totalLikes` on the `bp_itinerary` table. All the data in the column will be lost.
  - You are about to drop the column `totalViews` on the `bp_itinerary` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `bp_itinerary` DROP COLUMN `totalBookmarks`,
    DROP COLUMN `totalComments`,
    DROP COLUMN `totalLikes`,
    DROP COLUMN `totalViews`,
    ADD COLUMN `total_bookmarks` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `total_comments` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `total_likes` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `total_views` INTEGER NOT NULL DEFAULT 0;
