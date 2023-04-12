-- CreateTable
CREATE TABLE `bp_user` (
    `id` VARCHAR(50) NOT NULL,
    `email` VARCHAR(50) NOT NULL,
    `username` VARCHAR(50) NOT NULL,
    `password` VARCHAR(200) NOT NULL,
    `is_email_verified` BOOLEAN NOT NULL DEFAULT false,
    `is_traveler` BOOLEAN NOT NULL DEFAULT false,
    `is_merchant` BOOLEAN NOT NULL DEFAULT false,
    `is_admin` BOOLEAN NOT NULL DEFAULT false,
    `provider` VARCHAR(50) NULL,
    `provider_id` VARCHAR(200) NULL,
    `token_reset_password` VARCHAR(200) NULL,
    `token_fcm` VARCHAR(200) NULL,
    `is_blocked` BOOLEAN NOT NULL DEFAULT false,
    `created_by` VARCHAR(50) NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_user_email_key`(`email`),
    UNIQUE INDEX `bp_user_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_traveler` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `country_id` VARCHAR(50) NULL,
    `city_id` VARCHAR(50) NULL,
    `name` VARCHAR(200) NOT NULL,
    `gender` VARCHAR(200) NULL,
    `phone` VARCHAR(50) NOT NULL,
    `bio` VARCHAR(255) NULL,
    `occupation` VARCHAR(255) NULL,
    `address` TEXT NULL,
    `zip_code` VARCHAR(50) NULL,
    `birth_date` DATE NULL,
    `image` VARCHAR(255) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_traveler_user_id_key`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_user_setting` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `recommended_reading` BOOLEAN NOT NULL DEFAULT false,
    `new_post_from_bipi_staff` BOOLEAN NOT NULL DEFAULT false,
    `allow_email_notification` BOOLEAN NOT NULL DEFAULT false,
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `bp_user_setting_user_id_key`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_country` (
    `id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `latitude` FLOAT NULL,
    `longitude` FLOAT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_city` (
    `id` VARCHAR(191) NOT NULL,
    `country_id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `latitude` VARCHAR(200) NULL,
    `longitude` VARCHAR(200) NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_category` (
    `id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `notes` TEXT NULL,
    `order` INTEGER NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_category_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_category_country` (
    `id` VARCHAR(50) NOT NULL,
    `category_id` VARCHAR(50) NOT NULL,
    `country_id` VARCHAR(50) NOT NULL,
    `image` VARCHAR(255) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_tag` (
    `id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_tag_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_article` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `country_id` VARCHAR(50) NOT NULL,
    `city_id` VARCHAR(50) NOT NULL,
    `category_id` VARCHAR(50) NOT NULL,
    `is_sub_article` BOOLEAN NOT NULL DEFAULT false,
    `main_article_id` VARCHAR(50) NULL,
    `title` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(200) NOT NULL,
    `content` LONGTEXT NOT NULL,
    `description` LONGTEXT NULL,
    `image` VARCHAR(50) NOT NULL,
    `imageCaption` TEXT NOT NULL,
    `has_map` BOOLEAN NOT NULL DEFAULT false,
    `placeName` VARCHAR(200) NULL,
    `placeAddress` TEXT NULL,
    `placeLatitude` VARCHAR(200) NULL,
    `placeLongitude` VARCHAR(200) NULL,
    `publish_status` INTEGER NOT NULL DEFAULT 0,
    `views` INTEGER NOT NULL DEFAULT 0,
    `likes` INTEGER NOT NULL DEFAULT 0,
    `bookmarks` INTEGER NOT NULL DEFAULT 0,
    `comments` INTEGER NOT NULL DEFAULT 0,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_article_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_article_gallery` (
    `id` VARCHAR(50) NOT NULL,
    `article_id` VARCHAR(50) NOT NULL,
    `image` VARCHAR(50) NOT NULL,
    `image_caption` TEXT NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_article_favorite` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `article_id` VARCHAR(50) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_article_read` (
    `id` VARCHAR(50) NOT NULL,
    `article_id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_article_bookmark` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `article_id` VARCHAR(50) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_notification` (
    `id` VARCHAR(50) NOT NULL,
    `user_id_from` VARCHAR(50) NOT NULL,
    `user_id_to` VARCHAR(50) NOT NULL,
    `relation_id` VARCHAR(50) NULL,
    `subject` VARCHAR(200) NOT NULL,
    `description` VARCHAR(200) NOT NULL,
    `type` TINYINT NOT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_merchant_category` (
    `id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `image` VARCHAR(50) NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_merchant_category_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_merchant` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `merchant_category_id` VARCHAR(50) NOT NULL,
    `city_id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `phone_1` VARCHAR(50) NOT NULL,
    `phone_2` VARCHAR(50) NULL,
    `phone_3` VARCHAR(50) NULL,
    `npwp` VARCHAR(50) NOT NULL,
    `address` TEXT NULL,
    `zipCode` VARCHAR(50) NULL,
    `image` VARCHAR(50) NOT NULL,
    `pic_name` VARCHAR(200) NOT NULL,
    `pic_phone` VARCHAR(50) NOT NULL,
    `pic_email` VARCHAR(50) NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_merchant_hotel` (
    `id` VARCHAR(50) NOT NULL,
    `merchant_id` VARCHAR(50) NOT NULL,
    `star` INTEGER NOT NULL,
    `avg_rating` DOUBLE NOT NULL,
    `base_price` DOUBLE NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_merchant_hotel_merchant_id_key`(`merchant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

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
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_merchant_tourism_merchant_id_key`(`merchant_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_review` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `merchant_id` VARCHAR(50) NOT NULL,
    `type` INTEGER NOT NULL,
    `review` TEXT NOT NULL,
    `rating` INTEGER NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_wishlist` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `merchantId` VARCHAR(191) NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_article_comment` (
    `id` VARCHAR(50) NOT NULL,
    `article_id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `is_sub_comment` BOOLEAN NOT NULL DEFAULT false,
    `main_comment_id` VARCHAR(50) NULL,
    `reply_to` VARCHAR(50) NULL,
    `comment` TEXT NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_comment_like` (
    `id` VARCHAR(50) NOT NULL,
    `comment_id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_alert_message` (
    `id` VARCHAR(50) NOT NULL,
    `subject` VARCHAR(50) NOT NULL,
    `description` VARCHAR(200) NOT NULL,
    `status` VARCHAR(50) NOT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_config` (
    `id` VARCHAR(50) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `value` VARCHAR(200) NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `bp_config_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bp_api_log` (
    `id` VARCHAR(50) NOT NULL,
    `user_id` VARCHAR(50) NOT NULL,
    `activity` VARCHAR(200) NOT NULL,
    `ip` VARCHAR(200) NOT NULL,
    `service` VARCHAR(200) NOT NULL,
    `module` VARCHAR(200) NOT NULL,
    `endpoint` TEXT NOT NULL,
    `header_request` LONGTEXT NOT NULL,
    `request_payload` LONGTEXT NOT NULL,
    `response_payload` LONGTEXT NOT NULL,
    `notes` TEXT NULL,
    `created_by` VARCHAR(50) NOT NULL,
    `updated_by` VARCHAR(50) NULL,
    `deleted_by` VARCHAR(50) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `deleted_at` DATETIME(3) NULL,
    `is_deleted` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_ArticleToTag` (
    `A` VARCHAR(50) NOT NULL,
    `B` VARCHAR(50) NOT NULL,

    UNIQUE INDEX `_ArticleToTag_AB_unique`(`A`, `B`),
    INDEX `_ArticleToTag_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bp_traveler` ADD CONSTRAINT `bp_traveler_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_traveler` ADD CONSTRAINT `bp_traveler_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_country`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_traveler` ADD CONSTRAINT `bp_traveler_city_id_fkey` FOREIGN KEY (`city_id`) REFERENCES `bp_city`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_user_setting` ADD CONSTRAINT `bp_user_setting_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_city` ADD CONSTRAINT `bp_city_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_category_country` ADD CONSTRAINT `bp_category_country_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `bp_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_category_country` ADD CONSTRAINT `bp_category_country_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_country_id_fkey` FOREIGN KEY (`country_id`) REFERENCES `bp_country`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_city_id_fkey` FOREIGN KEY (`city_id`) REFERENCES `bp_city`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article` ADD CONSTRAINT `bp_article_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `bp_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_gallery` ADD CONSTRAINT `bp_article_gallery_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `bp_article`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_favorite` ADD CONSTRAINT `bp_article_favorite_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_favorite` ADD CONSTRAINT `bp_article_favorite_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `bp_article`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_read` ADD CONSTRAINT `bp_article_read_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `bp_article`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_read` ADD CONSTRAINT `bp_article_read_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_bookmark` ADD CONSTRAINT `bp_article_bookmark_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_bookmark` ADD CONSTRAINT `bp_article_bookmark_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `bp_article`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_notification` ADD CONSTRAINT `bp_notification_user_id_from_fkey` FOREIGN KEY (`user_id_from`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_notification` ADD CONSTRAINT `bp_notification_user_id_to_fkey` FOREIGN KEY (`user_id_to`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_merchant` ADD CONSTRAINT `bp_merchant_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_merchant` ADD CONSTRAINT `bp_merchant_merchant_category_id_fkey` FOREIGN KEY (`merchant_category_id`) REFERENCES `bp_merchant_category`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_merchant` ADD CONSTRAINT `bp_merchant_city_id_fkey` FOREIGN KEY (`city_id`) REFERENCES `bp_city`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_merchant_hotel` ADD CONSTRAINT `bp_merchant_hotel_merchant_id_fkey` FOREIGN KEY (`merchant_id`) REFERENCES `bp_merchant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_merchant_tourism` ADD CONSTRAINT `bp_merchant_tourism_merchant_id_fkey` FOREIGN KEY (`merchant_id`) REFERENCES `bp_merchant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_review` ADD CONSTRAINT `bp_review_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_review` ADD CONSTRAINT `bp_review_merchant_id_fkey` FOREIGN KEY (`merchant_id`) REFERENCES `bp_merchant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_wishlist` ADD CONSTRAINT `bp_wishlist_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_wishlist` ADD CONSTRAINT `bp_wishlist_merchantId_fkey` FOREIGN KEY (`merchantId`) REFERENCES `bp_merchant`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_comment` ADD CONSTRAINT `bp_article_comment_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `bp_article`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_article_comment` ADD CONSTRAINT `bp_article_comment_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_comment_like` ADD CONSTRAINT `bp_comment_like_comment_id_fkey` FOREIGN KEY (`comment_id`) REFERENCES `bp_article_comment`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_comment_like` ADD CONSTRAINT `bp_comment_like_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bp_api_log` ADD CONSTRAINT `bp_api_log_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `bp_user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ArticleToTag` ADD CONSTRAINT `_ArticleToTag_A_fkey` FOREIGN KEY (`A`) REFERENCES `bp_article`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_ArticleToTag` ADD CONSTRAINT `_ArticleToTag_B_fkey` FOREIGN KEY (`B`) REFERENCES `bp_tag`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
