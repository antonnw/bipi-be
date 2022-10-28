/*
  Warnings:

  - You are about to alter the column `role` on the `bp_user` table. The data in that column could be lost. The data in that column will be cast from `Enum("bp_user_role")` to `Enum("bp_user_role")`.

*/
-- AlterTable
ALTER TABLE `bp_user` MODIFY `role` ENUM('Member', 'Admin') NOT NULL DEFAULT 'Member';
