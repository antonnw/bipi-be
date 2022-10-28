-- CreateTable
CREATE TABLE `bp_merchant_tourism` (
    `id` VARCHAR(50) NOT NULL,
    `merchant_id` VARCHAR(50) NOT NULL,
    `avg_rating` DOUBLE NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL,
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_merchant_tourism_merchant_id_key`(`merchant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bp_merchant_tourism` ADD CONSTRAINT `bp_merchant_tourism_merchant_id_fkey` FOREIGN KEY (`merchant_id`) REFERENCES `bp_merchant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
