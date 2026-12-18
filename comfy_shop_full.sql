-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: comfy_shop
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `comfy_shop`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `comfy_shop` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `comfy_shop`;

--
-- Table structure for table `admin_archived_orders`
--

DROP TABLE IF EXISTS `admin_archived_orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_archived_orders` (
  `order_id` bigint unsigned NOT NULL,
  `archived_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  CONSTRAINT `fk_admin_archived_orders_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_archived_orders`
--

LOCK TABLES `admin_archived_orders` WRITE;
/*!40000 ALTER TABLE `admin_archived_orders` DISABLE KEYS */;
/*!40000 ALTER TABLE `admin_archived_orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cart_items`
--

DROP TABLE IF EXISTS `cart_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cart_items` (
  `cart_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `quantity` int unsigned NOT NULL,
  `added_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`cart_id`,`product_id`),
  KEY `ix_cart_items_product` (`product_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_cart_item_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cart_items`
--

LOCK TABLES `cart_items` WRITE;
/*!40000 ALTER TABLE `cart_items` DISABLE KEYS */;
INSERT INTO `cart_items` VALUES (2,4,1,'2026-12-08 22:17:05'),(2,16,1,'2026-12-08 22:17:12');
/*!40000 ALTER TABLE `cart_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `carts`
--

DROP TABLE IF EXISTS `carts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `carts` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned DEFAULT NULL,
  `session_key` char(64) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  UNIQUE KEY `session_key` (`session_key`),
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `carts`
--

LOCK TABLES `carts` WRITE;
/*!40000 ALTER TABLE `carts` DISABLE KEYS */;
INSERT INTO `carts` VALUES (1,2,NULL,'2026-11-19 16:02:52','2026-12-03 21:29:43'),(2,4,NULL,'2026-11-19 17:08:55','2026-12-08 22:17:12'),(3,1,NULL,'2026-11-19 17:09:11','2026-12-13 11:00:30'),(4,5,NULL,'2026-11-23 17:53:32','2026-11-23 17:53:32');
/*!40000 ALTER TABLE `carts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `parent_id` int unsigned DEFAULT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(140) NOT NULL,
  `description` text,
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` smallint unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`),
  KEY `ix_categories_parent` (`parent_id`,`sort_order`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,NULL,'Смартфони та телефони','smartphones','Мобільні телефони та смартфони','img/categories/smartphones.png',1,1),(2,NULL,'Ноутбуки та комп’ютери','laptops-computers','Ноутбуки, ПК та периферія','img/categories/laptops.png',2,1),(3,NULL,'Планшети','tablets','Планшетні комп’ютери',NULL,3,1),(4,NULL,'Телевізори та мультимедіа','tv-multimedia','Телевізори та мультимедіа','img/categories/tv.png',4,1),(5,NULL,'Побутова техніка','home-appliances','Техніка для дому та кухні','img/categories/home.png',5,1),(6,NULL,'Аудіо та аксесуари','audio-accessories','Навушники, колонки та аксесуари','img/categories/audio.png',6,1),(7,2,'Аксесуари для ноутбуків','computer-accessories','Миші, навушники, сумки та інші аксесуари','img/categories/laptops.png',7,1);
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favorites` (
  `user_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`,`product_id`),
  KEY `ix_favorites_product` (`product_id`),
  CONSTRAINT `fk_favorites_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_favorites_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favorites`
--

LOCK TABLES `favorites` WRITE;
/*!40000 ALTER TABLE `favorites` DISABLE KEYS */;
INSERT INTO `favorites` VALUES (1,1,'2026-12-13 10:44:38'),(2,1,'2026-12-04 22:22:27'),(2,2,'2026-12-04 22:22:27'),(2,3,'2026-12-04 22:22:29');
/*!40000 ALTER TABLE `favorites` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `order_items` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned DEFAULT NULL,
  `product_name` varchar(220) NOT NULL,
  `product_article` varchar(80) NOT NULL,
  `quantity` int unsigned NOT NULL,
  `unit_price` decimal(12,2) NOT NULL,
  `line_total` decimal(12,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_order_items_order` (`order_id`),
  KEY `ix_order_items_product` (`product_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_order_item_values` CHECK (((`quantity` > 0) and (`unit_price` >= 0) and (`line_total` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `order_items`
--

LOCK TABLES `order_items` WRITE;
/*!40000 ALTER TABLE `order_items` DISABLE KEYS */;
INSERT INTO `order_items` VALUES (1,1,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',7,23999.00,167993.00),(2,2,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',3,23999.00,71997.00),(3,2,2,'Ноутбук ігровий Lenovo LOQ Essential...','DEMO-LAP-02',2,86999.00,173998.00),(4,3,2,'Ноутбук ігровий Lenovo LOQ Essential...','DEMO-LAP-02',3,86999.00,260997.00),(5,4,3,'Ноутбук Asus Vivobook Go 15 E1504FA...','DEMO-LAP-03',2,26999.00,53998.00),(6,5,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',10,23999.00,239990.00),(7,5,5,'Ноутбук Apple MacBook Neo 13\" A18 P...','DEMO-LAP-05',5,40999.00,204995.00),(8,6,2,'Ноутбук ігровий Lenovo LOQ Essential...','DEMO-LAP-02',5,86999.00,434995.00),(9,7,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',5,23999.00,119995.00),(10,8,2,'Ноутбук ігровий Lenovo LOQ Essential...','DEMO-LAP-02',5,86999.00,434995.00),(11,8,4,'Ноутбук ігровий Acer Nitro V 15 ANV15...','DEMO-LAP-04',2,48999.00,97998.00),(12,9,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',5,23999.00,119995.00),(19,16,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',1,23999.00,23999.00),(20,16,48,'Навушники вкладиші бездротові JBL TWS','DEMO-HOME-JBL-TWS-01',5,3399.00,16995.00),(21,17,1,'Ноутбук Acer Aspire Lite AL15-53P (NX...','DEMO-LAP-01',1,23999.00,23999.00),(22,17,5,'Ноутбук Apple MacBook Neo 13\" A18 P...','DEMO-LAP-05',1,40999.00,40999.00),(23,17,2,'Ноутбук ігровий Lenovo LOQ Essential...','DEMO-LAP-02',1,86999.00,86999.00);
/*!40000 ALTER TABLE `order_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `orders` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_number` varchar(30) NOT NULL,
  `user_id` bigint unsigned NOT NULL,
  `status` enum('Нове','Підтверджено','Виконується','Виконано','Скасовано') NOT NULL DEFAULT 'Нове',
  `subtotal` decimal(12,2) NOT NULL,
  `delivery_cost` decimal(12,2) NOT NULL DEFAULT '0.00',
  `total_amount` decimal(12,2) NOT NULL,
  `delivery_method` enum('Кур’єр','Відділення','Самовивіз') NOT NULL,
  `payment_method` enum('Під час отримання','Демонстраційна онлайн-оплата') NOT NULL,
  `recipient_name` varchar(150) NOT NULL,
  `recipient_phone` varchar(30) NOT NULL,
  `delivery_address` varchar(500) NOT NULL,
  `customer_note` varchar(1000) DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `ix_orders_user_date` (`user_id`,`created_at`),
  KEY `ix_orders_status_date` (`status`,`created_at`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_order_amounts` CHECK (((`subtotal` >= 0) and (`delivery_cost` >= 0) and (`total_amount` >= 0)))
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `orders`
--

LOCK TABLES `orders` WRITE;
/*!40000 ALTER TABLE `orders` DISABLE KEYS */;
INSERT INTO `orders` VALUES (1,'DR11E206B00CBB4FECB1D0',1,'Нове',167993.00,0.00,167993.00,'Відділення','Під час отримання','Олександр Піхнвоський','380633121629','Черкаси, відділення 19','фівфівфівфі','2026-11-19 17:28:49','2026-11-19 17:28:49'),(2,'DR4DC97E73B6EF42FFA80C',1,'Нове',245995.00,0.00,245995.00,'Відділення','Під час отримання','фів фівфів','фівфіві','фівфів','фівфівфі','2026-11-19 17:29:51','2026-11-19 17:29:51'),(3,'DR49421219835841299E15',1,'Нове',260997.00,0.00,260997.00,'Кур’єр','Під час отримання','фів фів','фів','фів','фівфвфі','2026-11-19 17:30:38','2026-11-19 17:30:38'),(4,'DR3B3E187AE97348B99B11',4,'Нове',53998.00,0.00,53998.00,'Відділення','Під час отримання','El Obratno','фівфівфівфівіф','123123','12312312','2026-11-23 16:45:12','2026-11-23 16:45:12'),(5,'DR8F1807B7C520467B9B82',1,'Нове',444985.00,0.00,444985.00,'Кур’єр','Під час отримання','Олександр Пихновський','фввіфв','фівфів',NULL,'2026-11-23 16:55:30','2026-11-23 16:55:30'),(6,'DRF072BE469AF54E27B185',1,'Нове',434995.00,0.00,434995.00,'Відділення','Під час отримання','Олександр Пихновський','фывфыв','фывфывфы','фывфыв','2026-11-23 17:22:25','2026-11-23 17:22:25'),(7,'DR97A47F46F7174DD6A58E',1,'Нове',119995.00,0.00,119995.00,'Кур’єр','Під час отримання','Олександр Пихновський','asdasd','asdasd','asdasd','2026-11-29 13:07:09','2026-11-29 13:07:09'),(8,'DR70992C4DDD6D4FDCA813',2,'Нове',532993.00,0.00,532993.00,'Відділення','Під час отримання','Александр фівфівфівфів','+380633121529','Івано-Франківськ, Нова пошта: Відділення №5, вул. Галицька, 18',NULL,'2026-12-01 17:07:54','2026-12-01 17:07:54'),(9,'DR2A15E1376EAF4B81903C',2,'Нове',119995.00,0.00,119995.00,'Відділення','Під час отримання','Александр фвфывфывфыв','123123123123123','Івано-Франківськ, Нова пошта: Відділення №1, вул. Незалежності, 20',NULL,'2026-12-01 17:26:52','2026-12-03 23:10:00'),(16,'DR63E9FFB0543C4D358F76',1,'Нове',40994.00,0.00,40994.00,'Самовивіз','Під час отримання','Олександр Пихновський','123123123123','Івано-Франківськ, магазин Drit: ТРЦ “Велес”, вул. Вовчинецька, 225А',NULL,'2026-12-08 22:35:56','2026-12-08 22:35:56'),(17,'DRE0CB94D18061441AA1FB',1,'Нове',151997.00,0.00,151997.00,'Самовивіз','Під час отримання','Олександр Пихновський','123123123123','Івано-Франківськ, магазин Drit: вул. Гетьмана Мазепи, 171А',NULL,'2026-12-11 15:47:08','2026-12-11 15:47:08');
/*!40000 ALTER TABLE `orders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_attributes`
--

DROP TABLE IF EXISTS `product_attributes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_attributes` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `name` varchar(120) NOT NULL,
  `value` varchar(300) NOT NULL,
  `unit` varchar(40) DEFAULT NULL,
  `sort_order` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `ix_product_attributes_filter` (`name`,`value`),
  KEY `ix_product_attributes_product` (`product_id`,`sort_order`),
  CONSTRAINT `fk_product_attributes_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=256 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_attributes`
--

LOCK TABLES `product_attributes` WRITE;
/*!40000 ALTER TABLE `product_attributes` DISABLE KEYS */;
INSERT INTO `product_attributes` VALUES (1,28,'Діагональ екрану','6,9\"','',1),(2,28,'Обсяг ОЗП','12 ГБ','',2),(3,28,'Обсяг накопичувача','256 ГБ','',3),(4,28,'Операційна система','iOS','',4),(5,28,'Колір','Помаранчевий','',5),(6,28,'Клас','Флагмани','',6),(7,29,'Діагональ екрану','6,9\"','',1),(8,29,'Обсяг ОЗП','12 ГБ','',2),(9,29,'Обсяг накопичувача','256 ГБ','',3),(10,29,'Операційна система','Android','',4),(11,29,'Колір','Чорний','',5),(12,29,'Клас','Флагмани','',6),(13,29,'Клас','Для ігор','',7),(14,30,'Діагональ екрану','6,7\"','',1),(15,30,'Обсяг ОЗП','12 ГБ','',2),(16,30,'Обсяг накопичувача','512 ГБ','',3),(17,30,'Операційна система','Android','',4),(18,30,'Колір','Сірий','',5),(19,30,'Клас','Флагмани','',6),(20,31,'Діагональ екрану','6,1\"','',1),(21,31,'Обсяг ОЗП','8 ГБ','',2),(22,31,'Обсяг накопичувача','128 ГБ','',3),(23,31,'Операційна система','iOS','',4),(24,31,'Колір','Чорний','',5),(25,31,'Клас','Середній клас','',6),(26,32,'Діагональ екрану','6,3\"','',1),(27,32,'Обсяг ОЗП','16 ГБ','',2),(28,32,'Обсяг накопичувача','256 ГБ','',3),(29,32,'Операційна система','Android','',4),(30,32,'Колір','Чорний','',5),(31,32,'Клас','Флагмани','',6),(32,33,'Діагональ екрану','6,7\"','',1),(33,33,'Обсяг ОЗП','12 ГБ','',2),(34,33,'Обсяг накопичувача','256 ГБ','',3),(35,33,'Операційна система','Android','',4),(36,33,'Колір','Синій','',5),(37,33,'Клас','Середній клас','',6),(38,34,'Діагональ екрану','6,7\"','',1),(39,34,'Обсяг ОЗП','8 ГБ','',2),(40,34,'Обсяг накопичувача','256 ГБ','',3),(41,34,'Операційна система','Android','',4),(42,34,'Колір','Сірий','',5),(43,34,'Клас','Середній клас','',6),(44,35,'Діагональ екрану','6,7\"','',1),(45,35,'Обсяг ОЗП','8 ГБ','',2),(46,35,'Обсяг накопичувача','256 ГБ','',3),(47,35,'Операційна система','Android','',4),(48,35,'Колір','Чорний','',5),(49,35,'Клас','Середній клас','',6),(50,36,'Діагональ екрану','6,9\"','',1),(51,36,'Обсяг ОЗП','12 ГБ','',2),(52,36,'Обсяг накопичувача','256 ГБ','',3),(53,36,'Операційна система','Android','',4),(54,36,'Колір','Синій','',5),(55,36,'Клас','Складні','',6),(56,37,'Діагональ екрану','6,8\"','',1),(57,37,'Обсяг ОЗП','16 ГБ','',2),(58,37,'Обсяг накопичувача','512 ГБ','',3),(59,37,'Операційна система','Android','',4),(60,37,'Колір','Чорний','',5),(61,37,'Клас','Для ігор','',6),(62,37,'Клас','Флагмани','',7),(63,38,'Діагональ екрану','6,8\"','',1),(64,38,'Обсяг ОЗП','12 ГБ','',2),(65,38,'Обсяг накопичувача','512 ГБ','',3),(66,38,'Операційна система','Android','',4),(67,38,'Колір','Білий','',5),(68,38,'Клас','Середній клас','',6),(69,39,'Діагональ екрану','6,8\"','',1),(70,39,'Обсяг ОЗП','8 ГБ','',2),(71,39,'Обсяг накопичувача','256 ГБ','',3),(72,39,'Операційна система','Android','',4),(73,39,'Колір','Фіолетовий','',5),(74,39,'Клас','Бюджетні','',6),(75,39,'Клас','Середній клас','',7),(76,40,'Діагональ екрану','6,7\"','',1),(77,40,'Обсяг ОЗП','8 ГБ','',2),(78,40,'Обсяг накопичувача','256 ГБ','',3),(79,40,'Операційна система','Android','',4),(80,40,'Колір','Жовтий','',5),(81,40,'Клас','Для ігор','',6),(82,40,'Клас','Середній клас','',7),(83,41,'Діагональ екрану','6,7\"','',1),(84,41,'Обсяг ОЗП','8 ГБ','',2),(85,41,'Обсяг накопичувача','256 ГБ','',3),(86,41,'Операційна система','Android','',4),(87,41,'Колір','Білий','',5),(88,41,'Клас','Середній клас','',6),(89,42,'Діагональ екрану','6,7\"','',1),(90,42,'Обсяг ОЗП','4 ГБ','',2),(91,42,'Обсяг накопичувача','128 ГБ','',3),(92,42,'Операційна система','Android','',4),(93,42,'Колір','Зелений','',5),(94,42,'Клас','Бюджетні','',6),(95,43,'Діагональ екрану','6,5\"','',1),(96,43,'Обсяг ОЗП','12 ГБ','',2),(97,43,'Обсяг накопичувача','256 ГБ','',3),(98,43,'Операційна система','iOS','',4),(99,43,'Колір','Синій','',5),(100,43,'Клас','Флагмани','',6),(101,1,'Діагональ екрану','16','дюйма',1),(102,1,'Модель центрального процесора','Intel Core i5',NULL,2),(103,1,'Обсяг ОЗП','16','ГБ',3),(104,1,'Обсяг накопичувача','512','ГБ',4),(105,1,'Модель графічного процесора','AMD Radeon Graphics',NULL,5),(106,1,'Операційна система','Windows 11',NULL,6),(107,1,'Вага','1,4','кг',7),(108,2,'Діагональ екрану','15,6','дюйма',1),(109,2,'Модель центрального процесора','AMD Ryzen 5',NULL,2),(110,2,'Обсяг ОЗП','16','ГБ',3),(111,2,'Обсяг накопичувача','1024','ГБ',4),(112,2,'Модель графічного процесора','NVIDIA GeForce RTX 5060',NULL,5),(113,2,'Операційна система','Windows 11',NULL,6),(114,2,'Вага','1,6','кг',7),(115,3,'Діагональ екрану','14','дюйма',1),(116,3,'Модель центрального процесора','AMD Ryzen 5',NULL,2),(117,3,'Обсяг ОЗП','16','ГБ',3),(118,3,'Обсяг накопичувача','512','ГБ',4),(119,3,'Модель графічного процесора','Intel Iris Xe',NULL,5),(120,3,'Операційна система','Windows 11',NULL,6),(121,3,'Вага','1,8','кг',7),(122,4,'Діагональ екрану','15,6','дюйма',1),(123,4,'Модель центрального процесора','Intel Core i7',NULL,2),(124,4,'Обсяг ОЗП','32','ГБ',3),(125,4,'Обсяг накопичувача','1024','ГБ',4),(126,4,'Модель графічного процесора','NVIDIA GeForce RTX 3050',NULL,5),(127,4,'Операційна система','Windows 11',NULL,6),(128,4,'Вага','1,8','кг',7),(129,5,'Діагональ екрану','16,2','дюйма',1),(130,5,'Модель центрального процесора','Apple M4',NULL,2),(131,5,'Обсяг ОЗП','8','ГБ',3),(132,5,'Обсяг накопичувача','1024','ГБ',4),(133,5,'Модель графічного процесора','Apple GPU 10-core',NULL,5),(134,5,'Операційна система','macOS',NULL,6),(135,5,'Вага','1,6','кг',7),(136,6,'Діагональ екрану','14','дюйма',1),(137,6,'Модель центрального процесора','Intel Core i7',NULL,2),(138,6,'Обсяг ОЗП','8','ГБ',3),(139,6,'Обсяг накопичувача','512','ГБ',4),(140,6,'Модель графічного процесора','Intel UHD Graphics',NULL,5),(141,6,'Операційна система','Windows 11',NULL,6),(142,6,'Вага','1,8','кг',7),(143,7,'Діагональ екрану','14','дюйма',1),(144,7,'Модель центрального процесора','Intel Core i7',NULL,2),(145,7,'Обсяг ОЗП','16','ГБ',3),(146,7,'Обсяг накопичувача','512','ГБ',4),(147,7,'Модель графічного процесора','Intel Iris Xe',NULL,5),(148,7,'Операційна система','Windows 11',NULL,6),(149,7,'Вага','1,8','кг',7),(150,8,'Діагональ екрану','16','дюйма',1),(151,8,'Модель центрального процесора','Intel Core i5',NULL,2),(152,8,'Обсяг ОЗП','32','ГБ',3),(153,8,'Обсяг накопичувача','1024','ГБ',4),(154,8,'Модель графічного процесора','NVIDIA GeForce RTX 5060',NULL,5),(155,8,'Операційна система','Windows 11',NULL,6),(156,8,'Вага','2,2','кг',7),(157,9,'Діагональ екрану','14','дюйма',1),(158,9,'Модель центрального процесора','Intel Core i5',NULL,2),(159,9,'Обсяг ОЗП','8','ГБ',3),(160,9,'Обсяг накопичувача','512','ГБ',4),(161,9,'Модель графічного процесора','Intel UHD Graphics',NULL,5),(162,9,'Операційна система','Windows 11',NULL,6),(163,9,'Вага','1,4','кг',7),(164,10,'Діагональ екрану','15,6','дюйма',1),(165,10,'Модель центрального процесора','AMD Ryzen 5',NULL,2),(166,10,'Обсяг ОЗП','32','ГБ',3),(167,10,'Обсяг накопичувача','512','ГБ',4),(168,10,'Модель графічного процесора','NVIDIA GeForce RTX 3050',NULL,5),(169,10,'Операційна система','Windows 11',NULL,6),(170,10,'Вага','1,6','кг',7),(171,11,'Діагональ екрану','15,3','дюйма',1),(172,11,'Модель центрального процесора','Apple M5',NULL,2),(173,11,'Обсяг ОЗП','8','ГБ',3),(174,11,'Обсяг накопичувача','256','ГБ',4),(175,11,'Модель графічного процесора','Apple GPU 10-core',NULL,5),(176,11,'Операційна система','macOS',NULL,6),(177,11,'Вага','1,4','кг',7),(178,12,'Діагональ екрану','16','дюйма',1),(179,12,'Модель центрального процесора','Intel Core i7',NULL,2),(180,12,'Обсяг ОЗП','16','ГБ',3),(181,12,'Обсяг накопичувача','512','ГБ',4),(182,12,'Модель графічного процесора','Intel Iris Xe',NULL,5),(183,12,'Операційна система','Windows 11',NULL,6),(184,12,'Вага','1,6','кг',7),(185,13,'Діагональ екрану','16,2','дюйма',1),(186,13,'Модель центрального процесора','Apple M5',NULL,2),(187,13,'Обсяг ОЗП','16','ГБ',3),(188,13,'Обсяг накопичувача','1024','ГБ',4),(189,13,'Модель графічного процесора','Apple GPU 10-core',NULL,5),(190,13,'Операційна система','macOS',NULL,6),(191,13,'Вага','1,6','кг',7),(192,14,'Діагональ екрану','15,6','дюйма',1),(193,14,'Модель центрального процесора','Intel Core i7',NULL,2),(194,14,'Обсяг ОЗП','16','ГБ',3),(195,14,'Обсяг накопичувача','512','ГБ',4),(196,14,'Модель графічного процесора','NVIDIA GeForce RTX 3050',NULL,5),(197,14,'Операційна система','Windows 11',NULL,6),(198,14,'Вага','1,6','кг',7),(199,15,'Діагональ екрану','16','дюйма',1),(200,15,'Модель центрального процесора','AMD Ryzen 5',NULL,2),(201,15,'Обсяг ОЗП','16','ГБ',3),(202,15,'Обсяг накопичувача','512','ГБ',4),(203,15,'Модель графічного процесора','NVIDIA GeForce RTX 4050',NULL,5),(204,15,'Операційна система','Windows 11',NULL,6),(205,15,'Вага','1,8','кг',7),(206,16,'Діагональ екрану','16','дюйма',1),(207,16,'Модель центрального процесора','Intel Core i9',NULL,2),(208,16,'Обсяг ОЗП','32','ГБ',3),(209,16,'Обсяг накопичувача','512','ГБ',4),(210,16,'Модель графічного процесора','NVIDIA GeForce RTX 3050',NULL,5),(211,16,'Операційна система','Windows 11',NULL,6),(212,16,'Вага','1,6','кг',7),(213,45,'Тип пристрою','Портативна зарядна станція',NULL,1),(214,45,'Ємність батареї','1536','Вт·год',2),(215,45,'Номінальна потужність','1800','Вт',3),(216,45,'Тип акумулятора','LiFePO4',NULL,4),(217,45,'Ресурс батареї','3500','циклів',5),(218,45,'Гарантія','24','міс.',6),(219,46,'Тип пристрою','Бездротовий геймпад',NULL,1),(220,46,'Сумісність','PlayStation 5, Windows PC',NULL,2),(221,46,'Підключення','Bluetooth, USB-C',NULL,3),(222,46,'Вібровіддача','Так',NULL,4),(223,46,'Вбудований мікрофон','Так',NULL,5),(224,46,'Колір','Білий',NULL,6),(225,47,'Діагональ екрану','6,9','дюйма',1),(226,47,'Обсяг ОЗП','12','ГБ',2),(227,47,'Обсяг накопичувача','256','ГБ',3),(228,47,'Операційна система','iOS 27',NULL,4),(229,47,'Основна камера','48 + 48 + 48','Мп',5),(230,47,'Підтримка 5G','Так',NULL,6),(231,47,'Частота оновлення екрану','120','Гц',7),(232,48,'Тип','Бездротові навушники TWS',NULL,1),(233,48,'Підключення','Bluetooth 5.3',NULL,2),(234,48,'Час роботи навушників','5','год',3),(235,48,'Час роботи з футляром','24','год',4),(236,48,'Захист від вологи','IPX5',NULL,5),(237,49,'Тип посуду','Сковорода',NULL,1),(238,49,'Діаметр','28','см',2),(239,49,'Матеріал корпусу','Алюміній',NULL,3),(240,49,'Внутрішнє покриття','Антипригарне',NULL,4),(241,49,'Сумісність з плитами','Газова, електрична, індукційна',NULL,5),(242,49,'Можна мити в посудомийній машині','Так',NULL,6),(243,50,'Тип посуду','Каструля',NULL,1),(244,50,'Діаметр','24','см',2),(245,50,'Обсяг','5,2','л',3),(246,50,'Матеріал','Нержавіюча сталь',NULL,4),(247,50,'Сумісність з плитами','Усі типи плит',NULL,5),(248,50,'Можна мити в посудомийній машині','Так',NULL,6),(249,51,'Тип пристрою','Смарт-годинник',NULL,1),(250,51,'Діагональ екрану','1,4','дюйма',2),(251,51,'Тип дисплея','Super AMOLED',NULL,3),(252,51,'Розмір корпусу','44','мм',4),(253,51,'Захист від води','5 ATM',NULL,5),(254,51,'Час автономної роботи','до 36','год',6),(255,51,'Операційна система','Wear OS',NULL,7);
/*!40000 ALTER TABLE `product_attributes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `image_url` varchar(700) NOT NULL,
  `alt_text` varchar(220) DEFAULT NULL,
  `sort_order` smallint unsigned NOT NULL DEFAULT '0',
  `is_main` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `ix_product_images_order` (`product_id`,`sort_order`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=62 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES (1,1,'img/laptops/01-acer-aspire-lite-al15-53p.png','Ноутбук Acer Aspire Lite AL15-53P (NX...',1,1),(2,2,'img/laptops/02-lenovo-loq-essential.png','Ноутбук ігровий Lenovo LOQ Essential...',2,1),(3,3,'img/laptops/03-asus-vivobook-go-15.png','Ноутбук Asus Vivobook Go 15 E1504FA...',3,1),(4,4,'img/laptops/04-acer-nitro-v-15.png','Ноутбук ігровий Acer Nitro V 15 ANV15...',4,1),(5,5,'img/laptops/05-apple-macbook-neo-13.png','Ноутбук Apple MacBook Neo 13\" A18 P...',5,1),(6,6,'img/laptops/06-asus-vivobook-15.png','Ноутбук ASUS Vivobook 15 X1504MA-...',6,1),(7,7,'img/laptops/07-hp-omnibook-3-16.png','Ноутбук HP OmniBook 3 Laptop 16-by...',7,1),(8,8,'img/laptops/08-msi-thin-15.png','Ноутбук ігровий MSI Thin 15 B13VE (B1...',8,1),(9,9,'img/laptops/09-msi-modern-16s.png','Ноутбук MSI Modern 16S AI+ G3MG (9...',9,1),(10,10,'img/laptops/10-lenovo-legion-7.png','Ноутбук Lenovo Legion 7 16AGP11 (83...',10,1),(11,11,'img/laptops/11-apple-macbook-air-13.png','Ноутбук Apple MacBook Air 13.6\" M5 1...',11,1),(12,12,'img/laptops/12-lenovo-ideapad-pro-5.png','Ноутбук Lenovo IdeaPad Pro 5 16IAH10...',12,1),(13,13,'img/laptops/13-apple-macbook-pro-16.png','Ноутбук Apple MacBook Pro 16\' M5 Pro...',13,1),(14,14,'img/laptops/14-lenovo-loq-essential.png','Ноутбук ігровий Lenovo LOQ Essential...',14,1),(15,15,'img/laptops/15-asus-tuf-gaming.png','Ігровий ноутбук ASUS TUF Gaming F1...',15,1),(16,16,'img/laptops/16-dream-machines-rg5050.png','Ноутбук DREAM MACHINES RG5050-1...',16,1),(29,45,'img/main/8721f9d3-8b6c-495c-a376-9579a2e676f3.png','Зарядна станція універсальна EcoFlow',0,1),(30,46,'img/main/e3ba1eff-c422-4287-baf0-147e9a430000.png','Геймпад PlayStation DualSense',0,1),(31,47,'img/main/3bd30145-c0dd-46ad-86ac-b05677578b2d.png','Смартфон Apple iPhone 18 Pro Max',0,1),(32,48,'img/main/face7b1e-4bd0-44f8-8aea-459b46b1004e.png','Навушники вкладиші бездротові JBL TWS',0,1),(33,49,'img/main/a0bc53f4-b4c4-4a11-97da-1e3ea8af937e.png','Сковорода універсальна Krauff',0,1),(34,50,'img/main/2e3a0be0-3968-4d84-a996-abfbd527fa61.png','Каструля Tefal G7194656 Duetto+ 24 см',0,1),(35,51,'img/main/4d2be367-be16-46a2-a1f7-90f15dadd105.png','Смарт-годинник Samsung Galaxy Watch',0,1),(36,52,'img/accessories/mouse.svg','Миша Apple Magic Mouse',0,1),(37,53,'img/recs/logitech-m185.png','Миша Logitech M185 Wireless',0,1),(38,54,'img/recs/logitech-g502.png','Миша Logitech G502 HERO',0,1),(39,55,'img/accessories/mouse.svg','Миша Logitech Pebble M350s',0,1),(40,56,'img/accessories/hub.svg','Хаб Cablexpert USB-C 3-в-1',0,1),(41,57,'img/accessories/hub.svg','Хаб UGREEN USB-C 8-в-1',0,1),(42,58,'img/accessories/ssd.svg','Зовнішній SSD Kingston XS2000 500GB',0,1),(43,59,'img/accessories/ssd.svg','Зовнішній SSD SanDisk Extreme 1TB',0,1),(44,60,'img/accessories/earbuds.svg','Навушники Apple AirPods Pro 3',0,1),(45,61,'img/accessories/earbuds.svg','Навушники Canyon OnRun 11 TWS',0,1),(46,62,'img/accessories/headphones.svg','Навушники Apple AirPods Max 2',0,1),(47,63,'img/recs/jbl-t450bt.png','Навушники JBL T450BT',0,1),(48,64,'img/recs/sony-wh-ch.png','Навушники Sony WH-CH520',0,1),(49,65,'img/accessories/keyboard.svg','Клавіатура Apple Magic Keyboard UA',0,1),(50,66,'img/accessories/keyboard.svg','Клавіатура Logitech K380s',0,1),(51,67,'img/accessories/cable.svg','Кабель Baseus USB-C 1 м',0,1),(52,68,'img/accessories/cable.svg','Кабель UGREEN HDMI 2.1 2 м',0,1),(53,69,'img/accessories/watch.svg','Смарт-годинник Apple Watch SE 3',0,1),(54,70,'img/accessories/stand.svg','Підставка AXAGON STND-LRB',0,1),(55,71,'img/accessories/stand.svg','Охолоджувальна підставка Trust GXT 278',0,1),(56,72,'img/accessories/charger.svg','Блок живлення Merlion Asus 45W',0,1),(57,73,'img/accessories/charger.svg','Зарядний пристрій UGREEN Nexode 65W',0,1),(58,74,'img/recs/case-logic-bag.png','Сумка для ноутбука Case Logic 15.6\"',0,1),(59,75,'img/recs/picard-bag.png','Сумка для ноутбука Picard 15.6\"',0,1),(60,76,'img/accessories/webcam.svg','Вебкамера A4Tech Full HD 1080p',0,1),(61,77,'img/accessories/mousepad.svg','Килимок для миші Razer Strider',0,1);
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` int unsigned NOT NULL,
  `name` varchar(220) NOT NULL,
  `brand` varchar(100) NOT NULL,
  `model` varchar(120) DEFAULT NULL,
  `article` varchar(80) NOT NULL,
  `description` text,
  `price` decimal(12,2) NOT NULL,
  `old_price` decimal(12,2) DEFAULT NULL,
  `stock_quantity` int unsigned NOT NULL DEFAULT '0',
  `sort_order` smallint unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `article` (`article`),
  KEY `ix_products_category_active` (`category_id`,`is_active`),
  KEY `ix_products_brand` (`brand`),
  KEY `ix_products_price` (`price`),
  FULLTEXT KEY `ft_products_search` (`name`,`brand`,`model`,`article`,`description`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_products_old_price` CHECK (((`old_price` is null) or (`old_price` >= `price`))),
  CONSTRAINT `chk_products_price` CHECK ((`price` >= 0))
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES (1,2,'Ноутбук Acer Aspire Lite AL15-53P (NX...','Acer',NULL,'DEMO-LAP-01',NULL,23999.00,29999.00,5,1,1,'2026-11-11 18:34:46','2026-12-13 10:37:51'),(2,2,'Ноутбук ігровий Lenovo LOQ Essential...','Lenovo',NULL,'DEMO-LAP-02',NULL,86999.00,NULL,13,2,1,'2026-11-11 18:34:46','2026-12-11 17:47:07'),(3,2,'Ноутбук Asus Vivobook Go 15 E1504FA...','Asus',NULL,'DEMO-LAP-03',NULL,26999.00,38499.00,5,3,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(4,2,'Ноутбук ігровий Acer Nitro V 15 ANV15...','Acer',NULL,'DEMO-LAP-04',NULL,48999.00,54999.00,14,4,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(5,2,'Ноутбук Apple MacBook Neo 13\" A18 P...','Apple',NULL,'DEMO-LAP-05',NULL,40999.00,45999.00,15,5,1,'2026-11-11 18:34:46','2026-12-11 17:47:07'),(6,2,'Ноутбук ASUS Vivobook 15 X1504MA-...','ASUS',NULL,'DEMO-LAP-06',NULL,33499.00,39999.00,18,6,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(7,2,'Ноутбук HP OmniBook 3 Laptop 16-by...','HP',NULL,'DEMO-LAP-07',NULL,23999.00,32799.00,7,7,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(8,2,'Ноутбук ігровий MSI Thin 15 B13VE (B1...','MSI',NULL,'DEMO-LAP-08',NULL,49999.00,54999.00,9,8,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(9,2,'Ноутбук MSI Modern 16S AI+ G3MG (9...','MSI',NULL,'DEMO-LAP-09',NULL,54999.00,NULL,19,9,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(10,2,'Ноутбук Lenovo Legion 7 16AGP11 (83...','Lenovo',NULL,'DEMO-LAP-10',NULL,109999.00,NULL,16,10,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(11,2,'Ноутбук Apple MacBook Air 13.6\" M5 1...','Apple',NULL,'DEMO-LAP-11',NULL,98499.00,108999.00,16,11,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(12,2,'Ноутбук Lenovo IdeaPad Pro 5 16IAH10...','Lenovo',NULL,'DEMO-LAP-12',NULL,49999.00,NULL,14,12,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(13,2,'Ноутбук Apple MacBook Pro 16\' M5 Pro...','Apple',NULL,'DEMO-LAP-13',NULL,189399.00,208999.00,16,13,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(14,2,'Ноутбук ігровий Lenovo LOQ Essential...','Lenovo',NULL,'DEMO-LAP-14',NULL,47999.00,54999.00,18,14,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(15,2,'Ігровий ноутбук ASUS TUF Gaming F1...','ASUS',NULL,'DEMO-LAP-15',NULL,88999.00,NULL,5,15,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(16,2,'Ноутбук DREAM MACHINES RG5050-1...','DREAM MACHINES',NULL,'DEMO-LAP-16',NULL,69999.00,75999.00,16,16,1,'2026-11-11 18:34:46','2026-12-01 19:41:51'),(28,1,'Смартфон Apple iPhone 17 Pro Max 256GB Cosmic Orange','Apple',NULL,'DEMO-PHONE-01','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',69999.00,NULL,5,1,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(29,1,'Смартфон Samsung Galaxy S26 Ultra 12/256GB Titanium Black','Samsung',NULL,'DEMO-PHONE-02','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',64999.00,72999.00,5,2,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(30,1,'Смартфон Xiaomi 15T Pro 12/512GB Gray','Xiaomi',NULL,'DEMO-PHONE-03','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',29999.00,34999.00,5,3,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(31,1,'Смартфон Apple iPhone 16 128GB Black','Apple',NULL,'DEMO-PHONE-04','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',35999.00,39999.00,5,4,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(32,1,'Смартфон Google Pixel 10 Pro 16/256GB Obsidian','Google',NULL,'DEMO-PHONE-05','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',52999.00,NULL,5,5,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(33,1,'Смартфон Motorola Edge 60 Fusion 12/256GB Blue','Motorola',NULL,'DEMO-PHONE-06','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',15999.00,18999.00,5,6,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(34,1,'Смартфон Samsung Galaxy A56 5G 8/256GB Light Gray','Samsung',NULL,'DEMO-PHONE-07','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',17499.00,19999.00,5,7,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(35,1,'Смартфон Xiaomi Redmi Note 14 Pro 8/256GB Midnight Black','Xiaomi',NULL,'DEMO-PHONE-08','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',13499.00,NULL,5,8,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(36,1,'Смартфон Samsung Galaxy Z Flip7 12/256GB Blue Shadow','Samsung',NULL,'DEMO-PHONE-09','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',49999.00,54999.00,5,9,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(37,1,'Смартфон ігровий Asus ROG Phone 9 16/512GB Phantom Black','Asus',NULL,'DEMO-PHONE-10','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',48999.00,NULL,5,10,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(38,1,'Смартфон Realme 14 Pro+ 5G 12/512GB Pearl White','Realme',NULL,'DEMO-PHONE-11','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',18999.00,21999.00,5,11,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(39,1,'Смартфон Honor Magic7 Lite 8/256GB Titanium Purple','Honor',NULL,'DEMO-PHONE-12','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',11999.00,NULL,5,12,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(40,1,'Смартфон Poco X7 Pro 8/256GB Yellow','Poco',NULL,'DEMO-PHONE-13','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',12999.00,NULL,5,13,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(41,1,'Смартфон Nothing Phone (3a) 8/256GB White','Nothing',NULL,'DEMO-PHONE-14','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',13999.00,15999.00,5,14,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(42,1,'Смартфон Samsung Galaxy A16 4/128GB Light Green','Samsung',NULL,'DEMO-PHONE-15','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',6499.00,NULL,5,15,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(43,1,'Смартфон Apple iPhone 17 Air 256GB Sky Blue','Apple',NULL,'DEMO-PHONE-16','Демонстраційний товар із макета фронтенду. Характеристики наведені для прикладу.',54999.00,NULL,5,16,1,'2026-12-08 21:29:29','2026-12-08 21:29:29'),(45,5,'Зарядна станція універсальна EcoFlow','EcoFlow',NULL,'DEMO-HOME-ECOFLOW-01',NULL,52999.00,58500.00,5,0,1,'2026-12-09 00:34:58','2026-12-09 00:34:58'),(46,4,'Геймпад PlayStation DualSense','Sony','DualSense','DEMO-HOME-GAMEPAD-01',NULL,2799.00,3499.00,5,0,1,'2026-12-09 00:34:58','2026-12-09 00:34:58'),(47,1,'Смартфон Apple iPhone 18 Pro Max','Apple','iPhone 18 Pro Max','DEMO-HOME-IPHONE-01',NULL,84999.00,89999.00,5,0,1,'2026-12-09 00:34:58','2026-12-09 00:34:58'),(48,6,'Навушники вкладиші бездротові JBL TWS','JBL','TWS','DEMO-HOME-JBL-TWS-01',NULL,3399.00,3785.00,0,0,1,'2026-12-09 00:34:58','2026-12-09 00:35:56'),(49,5,'Сковорода універсальна Krauff','Krauff',NULL,'DEMO-HOME-KRAUFF-PAN-01',NULL,479.00,1130.00,5,0,1,'2026-12-09 00:34:58','2026-12-09 00:34:58'),(50,5,'Каструля Tefal G7194656 Duetto+ 24 см','Tefal','G7194656','DEMO-HOME-TEFAL-POT-01',NULL,1799.00,2349.00,5,0,1,'2026-12-09 00:34:58','2026-12-09 00:34:58'),(51,1,'Смарт-годинник Samsung Galaxy Watch','Samsung','Galaxy Watch','DEMO-HOME-WATCH-01',NULL,16999.00,18890.00,5,0,1,'2026-12-09 00:34:58','2026-12-09 00:34:58'),(52,7,'Миша Apple Magic Mouse','Apple','Magic Mouse','DEMO-ACC-001','Аксесуар для ноутбуків та комп’ютерної техніки.',4349.00,NULL,15,1,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(53,7,'Миша Logitech M185 Wireless','Logitech','M185','DEMO-ACC-002','Аксесуар для ноутбуків та комп’ютерної техніки.',799.00,NULL,18,2,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(54,7,'Миша Logitech G502 HERO','Logitech','G502 HERO','DEMO-ACC-003','Аксесуар для ноутбуків та комп’ютерної техніки.',2499.00,NULL,9,3,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(55,7,'Миша Logitech Pebble M350s','Logitech','Pebble M350s','DEMO-ACC-004','Аксесуар для ноутбуків та комп’ютерної техніки.',1599.00,NULL,12,4,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(56,7,'Хаб Cablexpert USB-C 3-в-1','Cablexpert','A-CM-COMBO3-01','DEMO-ACC-005','Аксесуар для ноутбуків та комп’ютерної техніки.',599.00,NULL,11,5,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(57,7,'Хаб UGREEN USB-C 8-в-1','UGREEN','CM512','DEMO-ACC-006','Аксесуар для ноутбуків та комп’ютерної техніки.',2599.00,NULL,7,6,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(58,7,'Зовнішній SSD Kingston XS2000 500GB','Kingston','XS2000 500GB','DEMO-ACC-007','Аксесуар для ноутбуків та комп’ютерної техніки.',7999.00,NULL,6,7,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(59,7,'Зовнішній SSD SanDisk Extreme 1TB','SanDisk','Extreme Portable SSD 1TB','DEMO-ACC-008','Аксесуар для ноутбуків та комп’ютерної техніки.',4999.00,NULL,8,8,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(60,7,'Навушники Apple AirPods Pro 3','Apple','AirPods Pro 3','DEMO-ACC-009','Аксесуар для ноутбуків та комп’ютерної техніки.',15399.00,NULL,6,9,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(61,7,'Навушники Canyon OnRun 11 TWS','Canyon','OnRun 11','DEMO-ACC-010','Аксесуар для ноутбуків та комп’ютерної техніки.',1049.00,NULL,14,10,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(62,7,'Навушники Apple AirPods Max 2','Apple','AirPods Max 2','DEMO-ACC-011','Аксесуар для ноутбуків та комп’ютерної техніки.',33999.00,NULL,4,11,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(63,7,'Навушники JBL T450BT','JBL','T450BT','DEMO-ACC-012','Аксесуар для ноутбуків та комп’ютерної техніки.',1499.00,NULL,10,12,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(64,7,'Навушники Sony WH-CH520','Sony','WH-CH520','DEMO-ACC-013','Аксесуар для ноутбуків та комп’ютерної техніки.',1999.00,NULL,8,13,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(65,7,'Клавіатура Apple Magic Keyboard UA','Apple','Magic Keyboard UA','DEMO-ACC-014','Аксесуар для ноутбуків та комп’ютерної техніки.',9999.00,NULL,5,14,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(66,7,'Клавіатура Logitech K380s','Logitech','K380s','DEMO-ACC-015','Аксесуар для ноутбуків та комп’ютерної техніки.',2199.00,NULL,9,15,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(67,7,'Кабель Baseus USB-C 1 м','Baseus','Superior USB-C 1m','DEMO-ACC-016','Аксесуар для ноутбуків та комп’ютерної техніки.',249.00,NULL,20,16,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(68,7,'Кабель UGREEN HDMI 2.1 2 м','UGREEN','HDMI 2.1 2m','DEMO-ACC-017','Аксесуар для ноутбуків та комп’ютерної техніки.',899.00,NULL,13,17,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(69,7,'Смарт-годинник Apple Watch SE 3','Apple','Watch SE 3 44mm','DEMO-ACC-018','Аксесуар для ноутбуків та комп’ютерної техніки.',19199.00,NULL,5,18,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(70,7,'Підставка AXAGON STND-LRB','AXAGON','STND-LRB','DEMO-ACC-019','Аксесуар для ноутбуків та комп’ютерної техніки.',3799.00,NULL,7,19,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(71,7,'Охолоджувальна підставка Trust GXT 278','Trust','GXT 278','DEMO-ACC-020','Аксесуар для ноутбуків та комп’ютерної техніки.',1299.00,NULL,11,20,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(72,7,'Блок живлення Merlion Asus 45W','Merlion','Asus 45W','DEMO-ACC-021','Аксесуар для ноутбуків та комп’ютерної техніки.',379.00,NULL,12,21,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(73,7,'Зарядний пристрій UGREEN Nexode 65W','UGREEN','Nexode 65W','DEMO-ACC-022','Аксесуар для ноутбуків та комп’ютерної техніки.',1699.00,NULL,9,22,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(74,7,'Сумка для ноутбука Case Logic 15.6\"','Case Logic','15.6-inch Laptop Bag','DEMO-ACC-023','Аксесуар для ноутбуків та комп’ютерної техніки.',1899.00,NULL,7,23,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(75,7,'Сумка для ноутбука Picard 15.6\"','Picard','Laptop Bag 15.6','DEMO-ACC-024','Аксесуар для ноутбуків та комп’ютерної техніки.',2799.00,NULL,6,24,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(76,7,'Вебкамера A4Tech Full HD 1080p','A4Tech','PK-925H','DEMO-ACC-025','Аксесуар для ноутбуків та комп’ютерної техніки.',1599.00,NULL,10,25,1,'2026-12-13 11:00:47','2026-12-13 11:00:47'),(77,7,'Килимок для миші Razer Strider','Razer','Strider','DEMO-ACC-026','Аксесуар для ноутбуків та комп’ютерної техніки.',1199.00,NULL,16,26,1,'2026-12-13 11:00:47','2026-12-13 11:00:47');
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` smallint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `roles`
--

LOCK TABLES `roles` WRITE;
/*!40000 ALTER TABLE `roles` DISABLE KEYS */;
INSERT INTO `roles` VALUES (2,'admin'),(1,'user');
/*!40000 ALTER TABLE `roles` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `firebase_uid` varchar(128) DEFAULT NULL,
  `role_id` smallint unsigned NOT NULL,
  `first_name` varchar(80) DEFAULT NULL,
  `last_name` varchar(80) DEFAULT NULL,
  `display_name` varchar(120) DEFAULT NULL,
  `email` varchar(254) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `is_blocked` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `firebase_uid` (`firebase_uid`),
  UNIQUE KEY `email` (`email`),
  KEY `fk_users_role` (`role_id`),
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'CDFOVsgMMZVKH2XzBlX4Xcq6llk2',2,'Олександр','Пихновський','Олександр Пихновський','sasha164164123@gmail.com',NULL,0,'2026-11-11 17:16:26','2026-12-08 22:29:53'),(2,'v30v5FCkNtW9PqMRlbDBG3Xdh0U2',1,'Александр',NULL,'Александр','lunavortex3@gmail.com',NULL,0,'2026-11-11 17:26:01','2026-12-04 22:22:15'),(3,'Jawv6HTycEcmovxOn5YzAIGJH3g2',1,'Sanero','Niger','Sanero Niger','saneroniger@gmail.com',NULL,0,'2026-11-13 16:25:04','2026-11-17 18:00:49'),(4,'AwSgwa6QmkPfnvFNcnxQP2zG1gz1',1,'El','Obratno','El Obratno','sasha164164164123@gmail.com',NULL,0,'2026-11-13 16:34:58','2026-12-07 16:43:48'),(5,'dxeb3j8oGbWLWl3MKlCbJVviJIn2',1,'Саша',NULL,'Саша','dirtadminka@gmail.com',NULL,0,'2026-11-23 17:53:25','2026-11-23 17:53:25');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping events for database 'comfy_shop'
--

--
-- Dumping routines for database 'comfy_shop'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-13 13:01:29
