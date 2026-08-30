-- ====================================================================
-- TOURIST SAFETY INTELLIGENCE PLATFORM - MYSQL DATABASE INITIALIZATION
-- Database: tourist_safety_db
-- Credentials: root / root
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `tourist_safety_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `tourist_safety_db`;

-- --------------------------------------------------------------------
-- 1. TABLE: users
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(128) NOT NULL,
  `email` VARCHAR(128) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `avatar` TEXT NULL,
  `home_country` VARCHAR(64) NOT NULL,
  `passport_country` VARCHAR(64) NULL,
  `emergency_contact_name` VARCHAR(128) NULL,
  `emergency_contact_phone` VARCHAR(64) NULL,
  `device_platform` VARCHAR(32) NOT NULL DEFAULT 'ios',
  `device_name` VARCHAR(128) NOT NULL DEFAULT 'iPhone',
  `trusted_status` VARCHAR(32) NOT NULL DEFAULT 'verified_traveler',
  `joined_date` VARCHAR(32) NOT NULL,
  `saved_safe_pins_count` INT NOT NULL DEFAULT 0,
  `offline_pack_downloaded` TINYINT(1) NOT NULL DEFAULT 0,
  `biometric_enabled` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 2. TABLE: cities
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `cities`;
CREATE TABLE `cities` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(128) NOT NULL,
  `country` VARCHAR(128) NOT NULL,
  `flag` VARCHAR(16) NOT NULL,
  `center_lat` DOUBLE NOT NULL,
  `center_lng` DOUBLE NOT NULL,
  `zoom` INT NOT NULL DEFAULT 14,
  `local_language` VARCHAR(64) NOT NULL,
  `local_language_code` VARCHAR(16) NOT NULL,
  `currency` VARCHAR(32) NOT NULL,
  `police_phone` VARCHAR(32) NOT NULL,
  `tourist_police_phone` VARCHAR(32) NULL,
  `ambulance_phone` VARCHAR(32) NOT NULL,
  `general_emergency_phone` VARCHAR(32) NOT NULL,
  `default_origin_name` VARCHAR(255) NOT NULL,
  `default_origin_lat` DOUBLE NOT NULL,
  `default_origin_lng` DOUBLE NOT NULL,
  `default_destination_name` VARCHAR(255) NOT NULL,
  `default_destination_lat` DOUBLE NOT NULL,
  `default_destination_lng` DOUBLE NOT NULL,
  `description` TEXT NOT NULL,
  `overall_safety_score` INT NOT NULL DEFAULT 80,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 3. TABLE: risk_zones
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `risk_zones`;
CREATE TABLE `risk_zones` (
  `id` VARCHAR(64) NOT NULL,
  `city_id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(128) NOT NULL,
  `level` VARCHAR(32) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `why_flagged` TEXT NOT NULL,
  `risk_description` TEXT NOT NULL,
  `time_window` VARCHAR(128) NOT NULL,
  `reported_incidents_month` INT NOT NULL DEFAULT 0,
  `recommended_action` TEXT NOT NULL,
  `tags_json` TEXT NULL,
  `center_lat` DOUBLE NOT NULL,
  `center_lng` DOUBLE NOT NULL,
  `polygon_json` LONGTEXT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_risk_zones_city` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 4. TABLE: scam_alerts
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `scam_alerts`;
CREATE TABLE `scam_alerts` (
  `id` VARCHAR(64) NOT NULL,
  `city_id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `risk_level` VARCHAR(32) NOT NULL,
  `location_name` VARCHAR(255) NOT NULL,
  `summary` TEXT NOT NULL,
  `modus_operandi` TEXT NOT NULL,
  `red_flags_json` TEXT NULL,
  `what_to_do` TEXT NOT NULL,
  `phrases_to_use` TEXT NULL,
  `reported_recently` VARCHAR(64) NOT NULL,
  `lat` DOUBLE NULL,
  `lng` DOUBLE NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_scam_alerts_city` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 5. TABLE: emergency_services
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `emergency_services`;
CREATE TABLE `emergency_services` (
  `id` VARCHAR(64) NOT NULL,
  `city_id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(128) NOT NULL,
  `type` VARCHAR(64) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `local_address` VARCHAR(255) NULL,
  `phone` VARCHAR(64) NOT NULL,
  `distance_km` DOUBLE NOT NULL DEFAULT 0.0,
  `is_24h` TINYINT(1) NOT NULL DEFAULT 1,
  `lat` DOUBLE NOT NULL,
  `lng` DOUBLE NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_emergency_services_city` FOREIGN KEY (`city_id`) REFERENCES `cities` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- 6. TABLE: feedbacks
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS `feedbacks`;
CREATE TABLE `feedbacks` (
  `id` VARCHAR(64) NOT NULL,
  `city_id` VARCHAR(64) NOT NULL,
  `city_name` VARCHAR(128) NOT NULL,
  `place_or_service_name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(64) NOT NULL,
  `experience_type` VARCHAR(64) NOT NULL,
  `star_rating` INT NOT NULL DEFAULT 5,
  `safety_rating` INT NOT NULL DEFAULT 5,
  `currency` VARCHAR(32) NOT NULL DEFAULT 'EUR (€)',
  `genuine_fair_price` DOUBLE NOT NULL DEFAULT 0.0,
  `actual_price_charged` DOUBLE NOT NULL DEFAULT 0.0,
  `overpaid_amount` DOUBLE NOT NULL DEFAULT 0.0,
  `overcharge_percentage` DOUBLE NOT NULL DEFAULT 0.0,
  `is_ripoff` TINYINT(1) NOT NULL DEFAULT 0,
  `user_name` VARCHAR(128) NOT NULL,
  `user_country` VARCHAR(64) NULL,
  `incident_time_window` VARCHAR(64) NOT NULL,
  `comment` TEXT NOT NULL,
  `advice_to_tourists` TEXT NOT NULL,
  `lat` DOUBLE NULL,
  `lng` DOUBLE NULL,
  `location_address` VARCHAR(255) NULL,
  `created_at` VARCHAR(64) NOT NULL,
  `upvotes` INT NOT NULL DEFAULT 0,
  `verified_tourist` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------------------
-- SEED DATA INSERTS
-- --------------------------------------------------------------------

-- Seed Users (Password: SafePass2025! hashed with bcrypt)
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `avatar`, `home_country`, `passport_country`, `emergency_contact_name`, `emergency_contact_phone`, `device_platform`, `device_name`, `trusted_status`, `joined_date`, `saved_safe_pins_count`, `offline_pack_downloaded`, `biometric_enabled`) VALUES
('usr_alex_01', 'Alex Thompson', 'alex@travelsafe.io', '$2a$08$2mS1b26v846gH61c5t10rO8B5S54g87x410.87z31.x3/x.33/x3/', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'United Kingdom', 'GBR', 'Sarah Thompson (Sister)', '+44 7700 900077', 'ios', 'iPhone 16 Pro', 'verified_traveler', '2025-01-15', 14, 1, 1),
('usr_elena_02', 'Elena Morales', 'elena.travels@safepass.com', '$2a$08$2mS1b26v846gH61c5t10rO8B5S54g87x410.87z31.x3/x.33/x3/', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 'Spain', 'ESP', 'Carlos Morales (Dad)', '+34 612 345 678', 'android', 'Samsung Galaxy S24 Ultra', 'pro_safety_member', '2025-02-01', 28, 1, 1),
('usr_demo_04', 'Guest Traveler', 'demo@safepass.com', '$2a$08$2mS1b26v846gH61c5t10rO8B5S54g87x410.87z31.x3/x.33/x3/', NULL, 'International Explorer', 'USA', 'Emergency Support Hub', '+1 800 555 0199', 'web', 'Chrome Web Browser', 'explorer', '2025-03-01', 3, 0, 1);

-- Seed City: Rome
INSERT INTO `cities` (`id`, `name`, `country`, `flag`, `center_lat`, `center_lng`, `zoom`, `local_language`, `local_language_code`, `currency`, `police_phone`, `tourist_police_phone`, `ambulance_phone`, `general_emergency_phone`, `default_origin_name`, `default_origin_lat`, `default_origin_lng`, `default_destination_name`, `default_destination_lat`, `default_destination_lng`, `description`, `overall_safety_score`) VALUES
('rome', 'Rome', 'Italy', '🇮🇹', 41.8955, 12.4964, 14, 'Italian', 'it', 'EUR (€)', '113', '06 67691', '118', '112', 'Roma Termini Station (Central Concourse)', 41.9014, 12.5015, 'The Colosseum (Piazza del Colosseo)', 41.8902, 12.4922, 'Ancient capital known for historic sights. While violent crime is low, station perimeters and transit hubs harbor seasoned pickpocket rings and unofficial taxi touts.', 82),
('paris', 'Paris', 'France', '🇫🇷', 48.8566, 2.3522, 14, 'French', 'fr', 'EUR (€)', '17', '01 40 70 70 70', '15', '112', 'Gare du Nord Station', 48.8809, 2.3553, 'Eiffel Tower (Champ de Mars)', 48.8584, 2.2945, 'Vibrant romance capital with world-class landmarks. Pickpocket syndicates target crowded metro lines (Line 1 & 4) and tourist hotspots like Sacré-Cœur.', 79),
('bangkok', 'Bangkok', 'Thailand', '🇹🇭', 13.7563, 100.5018, 14, 'Thai', 'th', 'THB (฿)', '191', '1155', '1669', '191', 'Khao San Road', 13.7589, 100.4974, 'Grand Palace', 13.7500, 100.4915, 'Bustling metropolis with rich culture. Tuk-tuk scams near major temples claiming attractions are closed remain common.', 85);

-- Seed Risk Zones
INSERT INTO `risk_zones` (`id`, `city_id`, `name`, `level`, `category`, `title`, `why_flagged`, `risk_description`, `time_window`, `reported_incidents_month`, `recommended_action`, `tags_json`, `center_lat`, `center_lng`, `polygon_json`) VALUES
('rome-rz-1', 'rome', 'Via Giolitti & South Termini Arcades', 'high_risk', 'unlit_alley', 'Dimly lit alleyway & opportunistic theft corridor', 'Documented 42+ phone/wallet snatchings this month. Broken streetlights and lack of commercial storefronts create blind spots after 8:30 PM.', 'Narrow cobblestone corridor flanking train tracks with minimal police patrol and multiple aggressive counterfeit hawkers.', 'High risk 19:30 - 05:00', 42, 'Take the well-lit northern boulevard (Via Cavour) with active restaurant foot traffic and municipal CCTV cameras.', '["Poor Lighting", "Pickpockets", "Station Fringe"]', 41.8985, 12.5042, '[{"lat":41.9005,"lng":12.5025},{"lat":41.8975,"lng":12.5055},{"lat":41.8958,"lng":12.5030},{"lat":41.8988,"lng":12.5002}]'),
('rome-rz-2', 'rome', 'Colosseum Metro Underpass & Via Sacra Touts', 'caution', 'scam', 'Gladiator Photo & Fake Skip-The-Line Syndicate', 'Unauthorized aggressive costumed actors demanding €50+ after photos and unauthorized sellers offering counterfeit QR tickets.', 'High crowd density bottleneck where distraction teams bump tourists while accomplices extract valuables from backpacks.', 'Active 10:00 - 18:30', 28, 'Keep bags in front, firmly decline unofficial ticket offers, and purchase only from the official CoopCulture kiosk.', '["Aggressive Touts", "Distraction Theft", "Fake Tickets"]', 41.8912, 12.4935, '[{"lat":41.8925,"lng":12.4915},{"lat":41.8920,"lng":12.4950},{"lat":41.8895,"lng":12.4945},{"lat":41.8900,"lng":12.4910}]'),
('rome-rz-3', 'rome', 'Monti Safe Commercial Corridor', 'safe', 'crowd_surge', 'Verified Safe Tourist & Dining Corridor', 'Consistently high foot traffic, brightly lit pedestrian zones, active Carabinieri patrols, and dense restaurant patios.', 'Designated safe pedestrian path recommended by Municipal Tourist Safety Bureau.', 'Safe 24/7', 2, 'Ideal walking route for solo travelers and families at any time of night.', '["Well Lit", "Police Patrols", "Open Cafés"]', 41.8958, 12.4925, '[{"lat":41.8990,"lng":12.4960},{"lat":41.8970,"lng":12.4990},{"lat":41.8935,"lng":12.4905},{"lat":41.8955,"lng":12.4875}]');

-- Seed Scam Alerts
INSERT INTO `scam_alerts` (`id`, `city_id`, `title`, `category`, `risk_level`, `location_name`, `summary`, `modus_operandi`, `red_flags_json`, `what_to_do`, `phrases_to_use`, `reported_recently`, `lat`, `lng`) VALUES
('rome-scam-1', 'rome', 'Unofficial Taxi Fixed "Airport/Colosseum" Flat Rate Gouge', 'taxi_overcharge', 'high_risk', 'Termini Station Taxi Rank & Via Giolitti Exit', 'Unlicensed drivers loiter inside station exits offering "Special Express Ride" and quote €30-€50 for a standard €9 metered trip.', 'Driver approaches holding a generic "Official City Taxi" laminated badge. Refuses to turn on the taximeter and demands cash upon arrival.', '["No official white car with taxi roof light", "Approaches you inside station concourse", "Refuses taximeter activation", "Demands cash upfront"]', 'Ignore loitering touts. Walk directly to the official white taxi line on Piazza dei Cinquecento or use FreeNow / Uber app.', 'Metta il tassametro, per favore! (Please turn on the meter!)', '14 reports today', 41.9010, 12.5010),
('rome-scam-2', 'rome', 'Friendship Bracelet & Rose Forcing Technique', 'bracelet_forcing', 'caution', 'Piazza di Spagna (Spanish Steps) & Colosseum Plaza', 'Street sellers forcefully tie yarn or drop roses into your hands, then aggressively demand €20-€30 while creating a scene.', 'Vendor smiles, says "Free gift for happy traveler", loops string around your finger, pulls it tight into a knot, then instantly shifts to aggressive demanding money.', '["Persistent unwanted gifts", "Direct physical touch", "Creating loud scene when rejected"]', 'Keep hands in pockets when walking past vendors. Say a firm "NO" and continue walking without stopping or making eye contact.', 'No grazie, non m\'interessa. (No thanks, I\'m not interested.)', '8 reports today', 41.9058, 12.4823);

-- Seed Emergency Services
INSERT INTO `emergency_services` (`id`, `city_id`, `name`, `type`, `address`, `local_address`, `phone`, `distance_km`, `is_24h`, `lat`, `lng`) VALUES
('rome-em-1', 'rome', 'Carabinieri Station Termini (Tourist Safety Desk)', 'tourist_police', 'Via Giovanni Giolitti 42, 00185 Roma RM', 'Stazione Termini Binario 1', '+39 06 488 5328', 0.2, 1, 41.9008, 12.5020),
('rome-em-2', 'rome', 'Policlinico Umberto I Hospital (Emergency ER)', 'hospital', 'Viale del Policlinico 155, 00161 Roma RM', 'Viale del Policlinico 155', '+39 06 49971', 1.1, 1, 41.9065, 12.5110),
('rome-em-3', 'rome', 'US Embassy in Rome (Consular Services)', 'embassy', 'Via Vittorio Veneto 121, 00187 Roma RM', 'Via Vittorio Veneto 121', '+39 06 46741', 1.5, 0, 41.9080, 12.4890);

-- Seed Feedbacks
INSERT INTO `feedbacks` (`id`, `city_id`, `city_name`, `place_or_service_name`, `category`, `experience_type`, `star_rating`, `safety_rating`, `currency`, `genuine_fair_price`, `actual_price_charged`, `overpaid_amount`, `overcharge_percentage`, `is_ripoff`, `user_name`, `user_country`, `incident_time_window`, `comment`, `advice_to_tourists`, `lat`, `lng`, `location_address`, `created_at`, `upvotes`, `verified_tourist`) VALUES
('fb-001', 'rome', 'Rome', 'Piazza Repubblica Taxi Stand', 'taxi_transport', 'overcharged_price', 1, 2, 'EUR (€)', 12.00, 45.00, 33.00, 275.0, 1, 'Sarah Jenkins', 'Canada', 'Late Night (22:00-04:00)', 'Driver refused meter at 11:30 PM after concert. Claimed late night flat fee was €45 for 2.5km distance.', 'Always make sure meter is reset to Tariff 1 before moving. Use FreeNow app for fixed rate guarantee.', 41.9015, 12.4960, 'Piazza della Repubblica, 00185 Roma RM', '2025-02-28T21:40:00Z', 24, 1),
('fb-002', 'rome', 'Rome', 'Gelateria near Trevi Fountain', 'dining_food', 'scam_fraud', 2, 4, 'EUR (€)', 3.50, 16.00, 12.50, 357.1, 1, 'Marco Rossi', 'Italy', 'Daylight', 'Did not display prices on large cones. Charged €16 for two scoops plus hidden service charge.', 'Check printed menu with official prices before ordering ice cream near tourist sights.', 41.9009, 12.4833, 'Via delle Muratte, 00187 Roma RM', '2025-03-01T14:15:00Z', 42, 1),
('fb-003', 'rome', 'Rome', 'Monti Carabinieri Safe Haven Kiosk', 'emergency_haven', 'safe_haven_hero', 5, 5, 'EUR (€)', 0.00, 0.00, 0.00, 0.0, 0, 'Elena Morales', 'Spain', 'Evening (18:00-22:00)', 'Officer helped me find lost phone left in official taxi within 30 minutes! Exceptional service.', 'If you feel unsafe or lose belongings, look for blue Carabinieri posts.', 41.8958, 12.4925, 'Piazza Madonna dei Monti, Roma', '2025-03-01T19:00:00Z', 58, 1);

