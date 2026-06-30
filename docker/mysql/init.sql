-- ============================================================
-- NEIGHBOURHOOD OS – DATABASE SCHEMA v1.0
-- Engine: MySQL 8.0 | Charset: utf8mb4_unicode_ci
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id                  INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    phone               VARCHAR(15)         NOT NULL,
    name                VARCHAR(100)        NULL,
    bio                 TEXT                NULL,
    avatar_url          VARCHAR(500)        NULL,
    avatar_public_id    VARCHAR(200)        NULL,
    role                ENUM('user','moderator','admin') NOT NULL DEFAULT 'user',
    is_active           TINYINT(1)          NOT NULL DEFAULT 1,
    is_verified         TINYINT(1)          NOT NULL DEFAULT 0,
    created_at          TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_phone (phone),
    INDEX idx_role (role),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- REFRESH TOKENS
-- ============================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    token_hash      VARCHAR(255)        NOT NULL,
    device_type     ENUM('android','ios','web') NOT NULL DEFAULT 'android',
    expires_at      TIMESTAMP           NOT NULL,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_token_hash (token_hash),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_expires (user_id, expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- DEVICE TOKENS (FCM)
-- ============================================================
CREATE TABLE IF NOT EXISTS device_tokens (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    fcm_token       VARCHAR(500)        NOT NULL,
    device_type     ENUM('android','ios') NOT NULL DEFAULT 'android',
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_device_type (user_id, device_type),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- NEIGHBORHOODS
-- ============================================================
CREATE TABLE IF NOT EXISTS neighborhoods (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    name            VARCHAR(200)        NOT NULL,
    city            VARCHAR(100)        NOT NULL,
    state           VARCHAR(100)        NOT NULL,
    country         VARCHAR(100)        NOT NULL DEFAULT 'India',
    pincode         VARCHAR(10)         NULL,
    latitude        DECIMAL(10,8)       NULL,
    longitude       DECIMAL(11,8)       NULL,
    description     TEXT                NULL,
    is_active       TINYINT(1)          NOT NULL DEFAULT 1,
    created_by      INT UNSIGNED        NOT NULL,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_pincode (pincode),
    INDEX idx_city_state (city, state),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_neighborhoods (
    id                  INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    user_id             INT UNSIGNED    NOT NULL,
    neighborhood_id     INT UNSIGNED    NOT NULL,
    is_primary          TINYINT(1)      NOT NULL DEFAULT 0,
    joined_at           TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_user_neighborhood (user_id, neighborhood_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_neighborhood_id (neighborhood_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- POSTS
-- ============================================================
CREATE TABLE IF NOT EXISTS posts (
    id                  INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    user_id             INT UNSIGNED    NOT NULL,
    neighborhood_id     INT UNSIGNED    NOT NULL,
    type                ENUM('question','announcement','lost_found','issue','event','general') NOT NULL,
    title               VARCHAR(300)    NULL,
    content             TEXT            NOT NULL,
    is_anonymous        TINYINT(1)      NOT NULL DEFAULT 0,
    status              ENUM('active','closed','removed') NOT NULL DEFAULT 'active',
    views_count         INT UNSIGNED    NOT NULL DEFAULT 0,
    comments_count      INT UNSIGNED    NOT NULL DEFAULT 0,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id),
    INDEX idx_neighborhood_feed (neighborhood_id, status, created_at),
    INDEX idx_neighborhood_type (neighborhood_id, type, status),
    INDEX idx_user_id (user_id),
    FULLTEXT INDEX ft_post (title, content)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS post_images (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    post_id         INT UNSIGNED        NOT NULL,
    url             VARCHAR(500)        NOT NULL,
    public_id       VARCHAR(200)        NOT NULL,
    thumbnail_url   VARCHAR(500)        NULL,
    display_order   TINYINT UNSIGNED    NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    INDEX idx_post_id (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- COMMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS comments (
    id              INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    post_id         INT UNSIGNED    NOT NULL,
    user_id         INT UNSIGNED    NOT NULL,
    parent_id       INT UNSIGNED    NULL,
    content         TEXT            NOT NULL,
    is_anonymous    TINYINT(1)      NOT NULL DEFAULT 0,
    status          ENUM('active','removed') NOT NULL DEFAULT 'active',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE,
    INDEX idx_post_status (post_id, status),
    INDEX idx_parent_id (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- MARKETPLACE
-- ============================================================
CREATE TABLE IF NOT EXISTS marketplace_listings (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    neighborhood_id INT UNSIGNED        NOT NULL,
    title           VARCHAR(300)        NOT NULL,
    description     TEXT                NOT NULL,
    price           DECIMAL(10,2)       NULL,
    is_free         TINYINT(1)          NOT NULL DEFAULT 0,
    is_negotiable   TINYINT(1)          NOT NULL DEFAULT 0,
    `condition`     ENUM('new','like_new','good','fair','poor') NOT NULL,
    category        VARCHAR(100)        NOT NULL,
    status          ENUM('active','sold','reserved','removed') NOT NULL DEFAULT 'active',
    views_count     INT UNSIGNED        NOT NULL DEFAULT 0,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id),
    INDEX idx_neighborhood_category (neighborhood_id, category, status),
    INDEX idx_user_id (user_id),
    INDEX idx_status (status),
    FULLTEXT INDEX ft_listing (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marketplace_images (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    listing_id      INT UNSIGNED        NOT NULL,
    url             VARCHAR(500)        NOT NULL,
    public_id       VARCHAR(200)        NOT NULL,
    thumbnail_url   VARCHAR(500)        NULL,
    display_order   TINYINT UNSIGNED    NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    FOREIGN KEY (listing_id) REFERENCES marketplace_listings(id) ON DELETE CASCADE,
    INDEX idx_listing_id (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SERVICES (LOCAL SERVICE PROVIDERS)
-- ============================================================
CREATE TABLE IF NOT EXISTS service_listings (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    neighborhood_id INT UNSIGNED        NOT NULL,
    title           VARCHAR(300)        NOT NULL,
    description     TEXT                NOT NULL,
    category        VARCHAR(100)        NOT NULL,
    price_type      ENUM('fixed','hourly','negotiable','free') NOT NULL,
    price           DECIMAL(10,2)       NULL,
    availability    VARCHAR(500)        NULL,
    is_verified     TINYINT(1)          NOT NULL DEFAULT 0,
    status          ENUM('active','inactive','removed') NOT NULL DEFAULT 'active',
    views_count     INT UNSIGNED        NOT NULL DEFAULT 0,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (neighborhood_id) REFERENCES neighborhoods(id),
    INDEX idx_neighborhood_category (neighborhood_id, category, status),
    INDEX idx_user_id (user_id),
    FULLTEXT INDEX ft_services (title, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_images (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    service_id      INT UNSIGNED        NOT NULL,
    url             VARCHAR(500)        NOT NULL,
    public_id       VARCHAR(200)        NOT NULL,
    thumbnail_url   VARCHAR(500)        NULL,
    display_order   TINYINT UNSIGNED    NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    FOREIGN KEY (service_id) REFERENCES service_listings(id) ON DELETE CASCADE,
    INDEX idx_service_id (service_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    user_id         INT UNSIGNED        NOT NULL,
    type            ENUM('comment','reply','announcement','marketplace','chat','system') NOT NULL,
    title           VARCHAR(200)        NOT NULL,
    body            TEXT                NOT NULL,
    data            JSON                NULL,
    is_read         TINYINT(1)          NOT NULL DEFAULT 0,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_read (user_id, is_read),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- CHAT
-- ============================================================
CREATE TABLE IF NOT EXISTS conversations (
    id                  INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    last_message_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_last_message_at (last_message_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS conversation_participants (
    id                  INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    conversation_id     INT UNSIGNED    NOT NULL,
    user_id             INT UNSIGNED    NOT NULL,
    last_read_at        TIMESTAMP       NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uq_conversation_user (conversation_id, user_id),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS messages (
    id                  INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    conversation_id     INT UNSIGNED    NOT NULL,
    sender_id           INT UNSIGNED    NOT NULL,
    content             TEXT            NOT NULL,
    type                ENUM('text','image') NOT NULL DEFAULT 'text',
    image_url           VARCHAR(500)    NULL,
    image_public_id     VARCHAR(200)    NULL,
    is_deleted          TINYINT(1)      NOT NULL DEFAULT 0,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    INDEX idx_conversation_created (conversation_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS reports (
    id              INT UNSIGNED        NOT NULL AUTO_INCREMENT,
    reporter_id     INT UNSIGNED        NOT NULL,
    type            ENUM('post','comment','listing','service','user') NOT NULL,
    target_id       INT UNSIGNED        NOT NULL,
    reason          ENUM('spam','harassment','inappropriate','fraud','other') NOT NULL,
    description     TEXT                NULL,
    status          ENUM('pending','reviewed','resolved','dismissed') NOT NULL DEFAULT 'pending',
    reviewed_by     INT UNSIGNED        NULL,
    reviewed_at     TIMESTAMP           NULL,
    created_at      TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (reporter_id) REFERENCES users(id),
    FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_type_status (type, status),
    INDEX idx_reporter_id (reporter_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
