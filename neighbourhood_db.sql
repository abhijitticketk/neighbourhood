-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 30, 2026 at 01:24 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `neighbourhood_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `comments`
--

CREATE TABLE `comments` (
  `id` int(10) UNSIGNED NOT NULL,
  `post_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `parent_id` int(10) UNSIGNED DEFAULT NULL,
  `content` text NOT NULL,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('active','removed') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `comments`
--

INSERT INTO `comments` (`id`, `post_id`, `user_id`, `parent_id`, `content`, `is_anonymous`, `status`, `created_at`, `updated_at`) VALUES
(1, 1, 1, NULL, 'Are you going', 0, 'active', '2026-06-30 07:59:52', '2026-06-30 07:59:52'),
(2, 1, 1, NULL, 'Bol na bc', 0, 'active', '2026-06-30 08:00:12', '2026-06-30 08:00:12'),
(3, 1, 2, NULL, 'Bakwas', 0, 'active', '2026-06-30 11:17:57', '2026-06-30 11:17:57');

-- --------------------------------------------------------

--
-- Table structure for table `conversations`
--

CREATE TABLE `conversations` (
  `id` int(10) UNSIGNED NOT NULL,
  `last_message_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `conversations`
--

INSERT INTO `conversations` (`id`, `last_message_at`, `created_at`) VALUES
(1, '2026-06-30 11:21:07', '2026-06-30 11:15:42');

-- --------------------------------------------------------

--
-- Table structure for table `conversation_participants`
--

CREATE TABLE `conversation_participants` (
  `id` int(10) UNSIGNED NOT NULL,
  `conversation_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `last_read_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `conversation_participants`
--

INSERT INTO `conversation_participants` (`id`, `conversation_id`, `user_id`, `last_read_at`) VALUES
(1, 1, 2, '2026-06-30 11:19:27'),
(2, 1, 1, '2026-06-30 11:24:52');

-- --------------------------------------------------------

--
-- Table structure for table `device_tokens`
--

CREATE TABLE `device_tokens` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `fcm_token` varchar(500) NOT NULL,
  `device_type` enum('android','ios') NOT NULL DEFAULT 'android',
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `device_tokens`
--

INSERT INTO `device_tokens` (`id`, `user_id`, `fcm_token`, `device_type`, `updated_at`) VALUES
(1, 1, 'flKVoGoZRnKsvJ9-ep3gg8:APA91bGIyXvEjF9DaHsITwwz3lPsY2hcZvL4g4ce1LFOxKDgIGaF9YS5trHMPj95uyjmEmn8bN-HdPfAFlg3hhH-duzqV4TnWQUIA4udG0ZUi3fhbNu4BhI', 'android', '2026-06-30 11:20:02'),
(4, 2, 'flKVoGoZRnKsvJ9-ep3gg8:APA91bGIyXvEjF9DaHsITwwz3lPsY2hcZvL4g4ce1LFOxKDgIGaF9YS5trHMPj95uyjmEmn8bN-HdPfAFlg3hhH-duzqV4TnWQUIA4udG0ZUi3fhbNu4BhI', 'android', '2026-06-30 11:15:24');

-- --------------------------------------------------------

--
-- Table structure for table `marketplace_images`
--

CREATE TABLE `marketplace_images` (
  `id` int(10) UNSIGNED NOT NULL,
  `listing_id` int(10) UNSIGNED NOT NULL,
  `url` varchar(500) NOT NULL,
  `public_id` varchar(200) NOT NULL,
  `thumbnail_url` varchar(500) DEFAULT NULL,
  `display_order` tinyint(3) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `marketplace_listings`
--

CREATE TABLE `marketplace_listings` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `neighborhood_id` int(10) UNSIGNED NOT NULL,
  `title` varchar(300) NOT NULL,
  `description` text NOT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `is_free` tinyint(1) NOT NULL DEFAULT 0,
  `is_negotiable` tinyint(1) NOT NULL DEFAULT 0,
  `condition` enum('new','like_new','good','fair','poor') NOT NULL,
  `category` varchar(100) NOT NULL,
  `status` enum('active','sold','reserved','removed') NOT NULL DEFAULT 'active',
  `views_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `marketplace_listings`
--

INSERT INTO `marketplace_listings` (`id`, `user_id`, `neighborhood_id`, `title`, `description`, `price`, `is_free`, `is_negotiable`, `condition`, `category`, `status`, `views_count`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Vvugxhhjjvvcf tjj gn. Let', 'T is chhhjj in ihfnn', 33.00, 0, 0, 'good', 'Furniture', 'active', 8, '2026-06-30 08:12:29', '2026-06-30 11:21:16'),
(2, 2, 1, 'Test Bicycle for Sale', 'A test listing created for chat testing purposes.', 1500.00, 0, 0, 'good', 'Vehicles', 'active', 2, '2026-06-30 08:39:08', '2026-06-30 11:20:30');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` int(10) UNSIGNED NOT NULL,
  `conversation_id` int(10) UNSIGNED NOT NULL,
  `sender_id` int(10) UNSIGNED NOT NULL,
  `content` text NOT NULL,
  `type` enum('text','image') NOT NULL DEFAULT 'text',
  `image_url` varchar(500) DEFAULT NULL,
  `image_public_id` varchar(200) DEFAULT NULL,
  `is_deleted` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `messages`
--

INSERT INTO `messages` (`id`, `conversation_id`, `sender_id`, `content`, `type`, `image_url`, `image_public_id`, `is_deleted`, `created_at`) VALUES
(1, 1, 2, 'Hi', 'text', NULL, NULL, 0, '2026-06-30 11:19:09'),
(2, 1, 2, 'Chutiye', 'text', NULL, NULL, 0, '2026-06-30 11:19:16'),
(3, 1, 2, 'All good 👍😊😊😊😊😊😊', 'text', NULL, NULL, 0, '2026-06-30 11:19:27'),
(4, 1, 1, 'Yes all good 💯😊😊😊💯💯💯💯', 'text', NULL, NULL, 0, '2026-06-30 11:20:48'),
(5, 1, 1, 'Ty APNA bata yede', 'text', NULL, NULL, 0, '2026-06-30 11:21:07');

-- --------------------------------------------------------

--
-- Table structure for table `neighborhoods`
--

CREATE TABLE `neighborhoods` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(200) NOT NULL,
  `city` varchar(100) NOT NULL,
  `state` varchar(100) NOT NULL,
  `country` varchar(100) NOT NULL DEFAULT 'India',
  `pincode` varchar(10) DEFAULT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(10) UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `neighborhoods`
--

INSERT INTO `neighborhoods` (`id`, `name`, `city`, `state`, `country`, `pincode`, `latitude`, `longitude`, `description`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Green Valley', 'Bengaluru', 'Karnataka', 'India', '560001', NULL, NULL, 'Test neighbourhood for development', 1, 1, '2026-06-30 07:47:02', '2026-06-30 07:47:02');

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `type` enum('comment','reply','announcement','marketplace','chat','system') NOT NULL,
  `title` varchar(200) NOT NULL,
  `body` text NOT NULL,
  `data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`data`)),
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `type`, `title`, `body`, `data`, `is_read`, `created_at`) VALUES
(1, 1, 'comment', 'New comment on your post', 'Test Neighbour commented on your post', '{\"postId\":\"1\",\"commentId\":\"3\"}', 1, '2026-06-30 11:17:57'),
(2, 1, 'chat', 'Test Neighbour', 'Hi', '{\"conversationId\":\"1\"}', 1, '2026-06-30 11:19:09'),
(3, 1, 'chat', 'Test Neighbour', 'Chutiye', '{\"conversationId\":\"1\"}', 1, '2026-06-30 11:19:17'),
(4, 1, 'chat', 'Test Neighbour', 'All good 👍😊😊😊😊😊😊', '{\"conversationId\":\"1\"}', 1, '2026-06-30 11:19:27'),
(5, 2, 'chat', 'Rrtyjj', 'Yes all good 💯😊😊😊💯💯💯💯', '{\"conversationId\":\"1\"}', 0, '2026-06-30 11:20:48'),
(6, 2, 'chat', 'Rrtyjj', 'Ty APNA bata yede', '{\"conversationId\":\"1\"}', 0, '2026-06-30 11:21:07');

-- --------------------------------------------------------

--
-- Table structure for table `posts`
--

CREATE TABLE `posts` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `neighborhood_id` int(10) UNSIGNED NOT NULL,
  `type` enum('question','announcement','lost_found','issue','event','general') NOT NULL,
  `title` varchar(300) DEFAULT NULL,
  `content` text NOT NULL,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('active','closed','removed') NOT NULL DEFAULT 'active',
  `views_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `comments_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `posts`
--

INSERT INTO `posts` (`id`, `user_id`, `neighborhood_id`, `type`, `title`, `content`, `is_anonymous`, `status`, `views_count`, `comments_count`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'announcement', NULL, 'Yfghhhhhhhhhhhhhhh hhhhhhhhhhhhhhhhh', 0, 'active', 8, 3, '2026-06-30 07:53:00', '2026-06-30 11:17:58'),
(2, 2, 1, 'event', NULL, 'Fhjvbmxxghb', 0, 'active', 1, 0, '2026-06-30 11:18:44', '2026-06-30 11:21:26');

-- --------------------------------------------------------

--
-- Table structure for table `post_images`
--

CREATE TABLE `post_images` (
  `id` int(10) UNSIGNED NOT NULL,
  `post_id` int(10) UNSIGNED NOT NULL,
  `url` varchar(500) NOT NULL,
  `public_id` varchar(200) NOT NULL,
  `thumbnail_url` varchar(500) DEFAULT NULL,
  `display_order` tinyint(3) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `refresh_tokens`
--

CREATE TABLE `refresh_tokens` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `device_type` enum('android','ios','web') NOT NULL DEFAULT 'android',
  `expires_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `refresh_tokens`
--

INSERT INTO `refresh_tokens` (`id`, `user_id`, `token_hash`, `device_type`, `expires_at`, `created_at`) VALUES
(1, 1, 'e4efc7bf20544aa2a894f6aabf8a9e3784ee95e3cd09f14ab98b6a98f0e28128', 'web', '2026-07-29 05:16:56', '2026-06-29 10:46:56'),
(2, 1, '9f64548f66c582a0df7b3eb7efde13f3306f4cd8a247a666b70a17f18612333d', 'web', '2026-07-29 05:22:45', '2026-06-29 10:52:45'),
(3, 1, '53d8b4dfb41373f9e64c69671ce60fcb324326b5f1992943dc0edad00d51f89f', 'web', '2026-07-29 05:23:39', '2026-06-29 10:53:39'),
(4, 1, '78904c079a128581e44f253ffccd9538ce8d83cf8ceae154fd2c3a1a62583d83', 'web', '2026-07-29 05:23:55', '2026-06-29 10:53:55'),
(5, 1, '86a0735862588e290d487628310ee12c8c7c9bf11def904980f7a451951393d4', 'web', '2026-07-29 05:26:22', '2026-06-29 10:56:22'),
(6, 1, '13526420285250aa301942f3484973e5a14025156e629ef740e88bb859883028', 'android', '2026-07-30 02:11:50', '2026-06-30 07:41:50'),
(7, 1, 'ec75c2836acb0279fca1c81bc24c9fd60f172d3105f3770a676b3b2605d9ce67', 'web', '2026-07-30 02:14:20', '2026-06-30 07:44:20'),
(8, 1, '3dfab8d53d689aff0228182e6c0ce9dc54f5047a0400666fd68ebdbc68a36b15', 'android', '2026-07-30 02:29:33', '2026-06-30 07:59:33'),
(9, 1, '554b01e5c0c66812c97ee6baa82c57fc0b32bbb2ac5920044e0c009f5a121496', 'android', '2026-07-30 02:53:35', '2026-06-30 08:23:35'),
(11, 1, '1e01eb7cd4060550559bff262a40eb262a9c02fa3e94903ea333044a97a0634c', 'android', '2026-07-30 05:50:00', '2026-06-30 11:20:00');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` int(10) UNSIGNED NOT NULL,
  `reporter_id` int(10) UNSIGNED NOT NULL,
  `type` enum('post','comment','listing','service','user') NOT NULL,
  `target_id` int(10) UNSIGNED NOT NULL,
  `reason` enum('spam','harassment','inappropriate','fraud','other') NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('pending','reviewed','resolved','dismissed') NOT NULL DEFAULT 'pending',
  `reviewed_by` int(10) UNSIGNED DEFAULT NULL,
  `reviewed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `service_images`
--

CREATE TABLE `service_images` (
  `id` int(10) UNSIGNED NOT NULL,
  `service_id` int(10) UNSIGNED NOT NULL,
  `url` varchar(500) NOT NULL,
  `public_id` varchar(200) NOT NULL,
  `thumbnail_url` varchar(500) DEFAULT NULL,
  `display_order` tinyint(3) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `service_listings`
--

CREATE TABLE `service_listings` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `neighborhood_id` int(10) UNSIGNED NOT NULL,
  `title` varchar(300) NOT NULL,
  `description` text NOT NULL,
  `category` varchar(100) NOT NULL,
  `price_type` enum('fixed','hourly','negotiable','free') NOT NULL,
  `price` decimal(10,2) DEFAULT NULL,
  `availability` varchar(500) DEFAULT NULL,
  `is_verified` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('active','inactive','removed') NOT NULL DEFAULT 'active',
  `views_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `service_listings`
--

INSERT INTO `service_listings` (`id`, `user_id`, `neighborhood_id`, `title`, `description`, `category`, `price_type`, `price`, `availability`, `is_verified`, `status`, `views_count`, `created_at`, `updated_at`) VALUES
(1, 2, 1, 'Test Plumbing Service', 'A test service created for chat testing purposes.', 'Plumbing', 'hourly', 300.00, NULL, 0, 'active', 0, '2026-06-30 08:38:56', '2026-06-30 08:38:56');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `phone` varchar(15) NOT NULL,
  `name` varchar(100) DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `avatar_public_id` varchar(200) DEFAULT NULL,
  `role` enum('user','moderator','admin') NOT NULL DEFAULT 'user',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `is_verified` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `phone`, `name`, `bio`, `avatar_url`, `avatar_public_id`, `role`, `is_active`, `is_verified`, `created_at`, `updated_at`) VALUES
(1, '+919881012691', 'Rrtyjj', NULL, NULL, NULL, 'admin', 1, 0, '2026-06-29 10:46:56', '2026-06-30 07:53:30'),
(2, '+919999000001', 'Test Neighbour', NULL, NULL, NULL, 'user', 1, 1, '2026-06-30 08:37:59', '2026-06-30 08:37:59');

-- --------------------------------------------------------

--
-- Table structure for table `user_neighborhoods`
--

CREATE TABLE `user_neighborhoods` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `neighborhood_id` int(10) UNSIGNED NOT NULL,
  `is_primary` tinyint(1) NOT NULL DEFAULT 0,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_neighborhoods`
--

INSERT INTO `user_neighborhoods` (`id`, `user_id`, `neighborhood_id`, `is_primary`, `joined_at`) VALUES
(1, 1, 1, 1, '2026-06-30 07:47:07'),
(2, 2, 1, 1, '2026-06-30 08:38:11');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `comments`
--
ALTER TABLE `comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `idx_post_status` (`post_id`,`status`),
  ADD KEY `idx_parent_id` (`parent_id`);

--
-- Indexes for table `conversations`
--
ALTER TABLE `conversations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_last_message_at` (`last_message_at`);

--
-- Indexes for table `conversation_participants`
--
ALTER TABLE `conversation_participants`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_conversation_user` (`conversation_id`,`user_id`),
  ADD KEY `idx_user_id` (`user_id`);

--
-- Indexes for table `device_tokens`
--
ALTER TABLE `device_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_device_type` (`user_id`,`device_type`);

--
-- Indexes for table `marketplace_images`
--
ALTER TABLE `marketplace_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_listing_id` (`listing_id`);

--
-- Indexes for table `marketplace_listings`
--
ALTER TABLE `marketplace_listings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_neighborhood_category` (`neighborhood_id`,`category`,`status`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_status` (`status`);
ALTER TABLE `marketplace_listings` ADD FULLTEXT KEY `ft_listing` (`title`,`description`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sender_id` (`sender_id`),
  ADD KEY `idx_conversation_created` (`conversation_id`,`created_at`);

--
-- Indexes for table `neighborhoods`
--
ALTER TABLE `neighborhoods`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_pincode` (`pincode`),
  ADD KEY `idx_city_state` (`city`,`state`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_read` (`user_id`,`is_read`),
  ADD KEY `idx_created_at` (`created_at`);

--
-- Indexes for table `posts`
--
ALTER TABLE `posts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_neighborhood_feed` (`neighborhood_id`,`status`,`created_at`),
  ADD KEY `idx_neighborhood_type` (`neighborhood_id`,`type`,`status`),
  ADD KEY `idx_user_id` (`user_id`);
ALTER TABLE `posts` ADD FULLTEXT KEY `ft_post` (`title`,`content`);

--
-- Indexes for table `post_images`
--
ALTER TABLE `post_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_post_id` (`post_id`);

--
-- Indexes for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_token_hash` (`token_hash`),
  ADD KEY `idx_user_expires` (`user_id`,`expires_at`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`),
  ADD KEY `reviewed_by` (`reviewed_by`),
  ADD KEY `idx_type_status` (`type`,`status`),
  ADD KEY `idx_reporter_id` (`reporter_id`);

--
-- Indexes for table `service_images`
--
ALTER TABLE `service_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_service_id` (`service_id`);

--
-- Indexes for table `service_listings`
--
ALTER TABLE `service_listings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_neighborhood_category` (`neighborhood_id`,`category`,`status`),
  ADD KEY `idx_user_id` (`user_id`);
ALTER TABLE `service_listings` ADD FULLTEXT KEY `ft_services` (`title`,`description`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_phone` (`phone`),
  ADD KEY `idx_role` (`role`),
  ADD KEY `idx_is_active` (`is_active`);

--
-- Indexes for table `user_neighborhoods`
--
ALTER TABLE `user_neighborhoods`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_neighborhood` (`user_id`,`neighborhood_id`),
  ADD KEY `idx_user_id` (`user_id`),
  ADD KEY `idx_neighborhood_id` (`neighborhood_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `comments`
--
ALTER TABLE `comments`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `conversations`
--
ALTER TABLE `conversations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `conversation_participants`
--
ALTER TABLE `conversation_participants`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `device_tokens`
--
ALTER TABLE `device_tokens`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `marketplace_images`
--
ALTER TABLE `marketplace_images`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `marketplace_listings`
--
ALTER TABLE `marketplace_listings`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `neighborhoods`
--
ALTER TABLE `neighborhoods`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `posts`
--
ALTER TABLE `posts`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `post_images`
--
ALTER TABLE `post_images`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `service_images`
--
ALTER TABLE `service_images`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `service_listings`
--
ALTER TABLE `service_listings`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `user_neighborhoods`
--
ALTER TABLE `user_neighborhoods`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `comments`
--
ALTER TABLE `comments`
  ADD CONSTRAINT `comments_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `comments_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `comments_ibfk_3` FOREIGN KEY (`parent_id`) REFERENCES `comments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `conversation_participants`
--
ALTER TABLE `conversation_participants`
  ADD CONSTRAINT `conversation_participants_ibfk_1` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `conversation_participants_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `device_tokens`
--
ALTER TABLE `device_tokens`
  ADD CONSTRAINT `device_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `marketplace_images`
--
ALTER TABLE `marketplace_images`
  ADD CONSTRAINT `marketplace_images_ibfk_1` FOREIGN KEY (`listing_id`) REFERENCES `marketplace_listings` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `marketplace_listings`
--
ALTER TABLE `marketplace_listings`
  ADD CONSTRAINT `marketplace_listings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `marketplace_listings_ibfk_2` FOREIGN KEY (`neighborhood_id`) REFERENCES `neighborhoods` (`id`);

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`);

--
-- Constraints for table `neighborhoods`
--
ALTER TABLE `neighborhoods`
  ADD CONSTRAINT `neighborhoods_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `posts`
--
ALTER TABLE `posts`
  ADD CONSTRAINT `posts_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `posts_ibfk_2` FOREIGN KEY (`neighborhood_id`) REFERENCES `neighborhoods` (`id`);

--
-- Constraints for table `post_images`
--
ALTER TABLE `post_images`
  ADD CONSTRAINT `post_images_ibfk_1` FOREIGN KEY (`post_id`) REFERENCES `posts` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD CONSTRAINT `refresh_tokens_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reports`
--
ALTER TABLE `reports`
  ADD CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `reports_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `service_images`
--
ALTER TABLE `service_images`
  ADD CONSTRAINT `service_images_ibfk_1` FOREIGN KEY (`service_id`) REFERENCES `service_listings` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `service_listings`
--
ALTER TABLE `service_listings`
  ADD CONSTRAINT `service_listings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `service_listings_ibfk_2` FOREIGN KEY (`neighborhood_id`) REFERENCES `neighborhoods` (`id`);

--
-- Constraints for table `user_neighborhoods`
--
ALTER TABLE `user_neighborhoods`
  ADD CONSTRAINT `user_neighborhoods_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_neighborhoods_ibfk_2` FOREIGN KEY (`neighborhood_id`) REFERENCES `neighborhoods` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
