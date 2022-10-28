/*
  Warnings:

  - A unique constraint covering the columns `[name]` on the table `bp_area` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_city` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_config` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_country` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_merchant` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_merchant_category` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_tag` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `bp_traveler` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `bp_area_name_key` ON `bp_area`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_city_name_key` ON `bp_city`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_config_name_key` ON `bp_config`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_country_name_key` ON `bp_country`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_merchant_name_key` ON `bp_merchant`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_merchant_category_name_key` ON `bp_merchant_category`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_tag_name_key` ON `bp_tag`(`name`);

-- CreateIndex
CREATE UNIQUE INDEX `bp_traveler_name_key` ON `bp_traveler`(`name`);
