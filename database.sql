-- =====================================================
-- TripMate Database Setup
-- =====================================================

CREATE DATABASE IF NOT EXISTS tripmate;
USE tripmate;

-- Users Table
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(15),
  profile_img VARCHAR(255),
  bio TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Destinations Table
CREATE TABLE destinations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  image_url VARCHAR(255),
  price_per_person DECIMAL(10, 2),
  duration_days INT,
  best_season VARCHAR(50),
  highlights TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Travel Groups Table
CREATE TABLE travel_groups (
  id INT PRIMARY KEY AUTO_INCREMENT,
  group_name VARCHAR(100) NOT NULL,
  creator_id INT NOT NULL,
  destination_id INT NOT NULL,
  group_size INT,
  start_date DATE,
  end_date DATE,
  status ENUM('planning', 'confirmed', 'completed', 'cancelled') DEFAULT 'planning',
  budget DECIMAL(10, 2),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (creator_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

-- Group Members Table
CREATE TABLE group_members (
  id INT PRIMARY KEY AUTO_INCREMENT,
  group_id INT NOT NULL,
  user_id INT NOT NULL,
  joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (group_id) REFERENCES travel_groups(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_member (group_id, user_id)
);

-- Hotels Table
CREATE TABLE hotels (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  destination_id INT NOT NULL,
  description TEXT,
  image_url VARCHAR(255),
  price_per_night DECIMAL(10, 2),
  rating DECIMAL(3, 1),
  amenities TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

-- Bookings Table
CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  group_id INT,
  hotel_id INT,
  check_in DATE,
  check_out DATE,
  total_price DECIMAL(10, 2),
  status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (group_id) REFERENCES travel_groups(id) ON DELETE SET NULL,
  FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE SET NULL
);

-- Reviews Table
CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  destination_id INT,
  hotel_id INT,
  rating INT CHECK(rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE,
  FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

-- Tours Table
CREATE TABLE tours (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  destination_id INT NOT NULL,
  description TEXT,
  image_url VARCHAR(255),
  price_per_person DECIMAL(10, 2),
  duration_hours INT,
  guide_name VARCHAR(100),
  max_people INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (destination_id) REFERENCES destinations(id) ON DELETE CASCADE
);

-- =====================================================
-- Insert Sample Data
-- =====================================================

-- Sample Destinations
INSERT INTO destinations (name, description, image_url, price_per_person, duration_days, best_season, highlights)
VALUES 
  ('Goa', 'Paradise beaches and vibrant nightlife', 'https://media.istockphoto.com/id/535168027/photo/india-goa-palolem-beach.jpg?s=612x612&w=0&k=20&c=iGV1Ue0Efj87dQirWnUpZVG1dNobUjfVvMGdKHTJ7Qg=', 8999, 4, 'November-February', 'Beaches,Nightlife,Water Sports'),
  ('Kerala', 'Tranquil backwaters and tea gardens', 'https://www.tyndistravel.com/uploads/blog/image/top-15-most-visited-kerala-tourist-places-kerala-tourism.jpg', 12999, 5, 'October-May', 'Backwaters,Houseboats,Nature'),
  ('Kashmir', 'Snow-capped peaks and serene lakes', 'https://s7ap1.scene7.com/is/image/incredibleindia/1-amarnath-yatra-pahalgam-jammu-kashmir-city-hero?qlt=82&ts=1726816087141', 14999, 6, 'June-September', 'Mountains,Lakes,Adventure'),
  ('Rajasthan', 'Royal palaces and desert landscapes', 'https://media-cdn.tripadvisor.com/media/attractions-splice-spp-674x446/09/56/7d/e3.jpg', 11999, 7, 'October-March', 'Palaces,Forts,Desert Safari'),
  ('Himachal Pradesh', 'Mountain paradise and scenic valleys', 'https://www.fabhotels.com/blog/wp-content/uploads/2024/02/b39a81e3-himachal-pradesh.jpg', 13999, 6, 'March-June', 'Trekking,Adventure,Snowfall'),
  ('Uttarakhand', 'Spiritual journey and Himalayan beauty', 'https://images.unsplash.com/photo-1563396983906-b3795482a59a?w=500', 10999, 5, 'April-June', 'Temples,Rivers,Mountains');

-- Sample Hotels
INSERT INTO hotels (name, destination_id, description, image_url, price_per_night, rating, amenities)
VALUES
  ('Beachside Resort Goa', 1, 'Luxury beachfront resort with stunning ocean views', 'https://static.wixstatic.com/media/b13632_592936a53e664fd48316421c4b2aafb9~mv2.jpg/v1/fill/w_640,h_470,al_c,q_80,usm_0.66_1.00_0.01,enc_avif,quality_auto/b13632_592936a53e664fd48316421c4b2aafb9~mv2.jpg', 5000, 4.8, 'Pool,Spa,Restaurant,WiFi,Beach Access'),
  ('Palm Paradise Hotel', 1, 'Cozy hotel near Baga Beach', 'https://www.hotels2see.com/sites/default/files/images/luxury-wooden-room-view-chilean-forest.jpg', 3500, 4.5, 'Restaurant,WiFi,Parking,Pool'),
  ('Backwater Haven', 2, 'Traditional Kerala houseboat experience', 'https://www.indianluxurytrains.com/wp-content/uploads/2015/06/Marari-Beach-Resort-Mararikulam-1.jpg', 6000, 4.7, 'Houseboat,Traditional Cuisine,Scenic Views'),
  ('Tea Garden Resort', 2, 'Luxury resort amid tea plantations', 'https://assets.cntraveller.in/photos/67d90fa12eb919f0c89768a8/16:9/w_1024%2Cc_limit/DJI_0273.jpg ', 4500, 4.6, 'Spa,Restaurant,Garden,WiFi'),
  ('Dal Lake Hotel', 3, 'Iconic hotel with lake views', 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=500', 7000, 4.9, 'Lake View,Restaurant,Heating,WiFi'),
  ('Mountain View Lodge', 3, 'Cozy mountain retreat', 'https://r1imghtlak.mmtcdn.com/36a335088d1111eeaff30a58a9feac02.jpg', 5500, 4.4, 'Mountain View,Restaurant,Fireplace,WiFi'),
  ('Royal Palace Hotel', 4, 'Heritage hotel in a restored palace', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=500', 8000, 4.8, 'Palace Setting,Pool,Spa,Restaurant,WiFi'),
  ('Desert Camp Jaisalmer', 4, 'Authentic desert camping experience', 'https://cf.bstatic.com/xdata/images/hotel/max1024x768/747293116.jpg?k=1e72b25c8de2ddcdae03c14ea646323d4eb48d8f59b98592e41fe575dc5aa8f9&o=&hp=1', 4000, 4.3, 'Desert Safari,Bonfire,Cultural Programs,Dining'),
  ('Himalayan Heights', 5, 'Modern hotel with panoramic mountain views', 'https://www.kayak.co.in/rimg/himg/b7/df/8f/expedia_group-322138-157975604-864763.jpg?width=1366&height=768&crop=true', 6500, 4.7, 'Mountain View,Restaurant,Spa,Adventure Activities,WiFi'),
  ('Valley View Resort', 5, 'Peaceful resort nestled in valleys', 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=500', 5000, 4.5, 'Valley View,Restaurant,Bonfire,Trekking,WiFi'),
  ('Ganga View Hotel', 6, 'Spiritual retreat on the banks of Ganges', 'https://gos3.ibcdn.com/e3cb9a2c7e9e11edaf670a58a9feac02.jpg', 4500, 4.6, 'River View,Yoga Center,Restaurant,WiFi'),
  ('Rishikesh Adventure Lodge', 6, 'Perfect base for adventure activities', 'https://clubmahindra.gumlet.io/blog/media/section_images/visit-in-u-b6fa5a61e8c38c7.jpg?w=376&dpr=2.6', 3800, 4.4, 'Adventure Sports,Restaurant,Camping,WiFi');

-- Sample Users
INSERT INTO users (name, email, password, phone, bio)
VALUES
  ('Amit Sharma', 'amit.sharma@email.com', '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890', '9876543210', 'Adventure enthusiast and travel blogger'),
  ('Priya Singh', 'priya.singh@email.com', '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890', '9876543211', 'Love exploring mountains and cultures'),
  ('Rahul Kumar', 'rahul.kumar@email.com', '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890', '9876543212', 'Beach lover and photography enthusiast'),
  ('Sneha Patel', 'sneha.patel@email.com', '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890', '9876543213', 'Spiritual traveler seeking peace'),
  ('Vikram Mehta', 'vikram.mehta@email.com', '$2b$10$abcdefghijklmnopqrstuvwxyz1234567890', '9876543214', 'Corporate professional who loves weekend getaways');

-- Sample Travel Groups
INSERT INTO travel_groups (group_name, creator_id, destination_id, group_size, start_date, end_date, status, budget, description)
VALUES
  ('Goa Beach Party', 1, 1, 8, '2025-12-15', '2025-12-19', 'planning', 40000, 'Fun-filled beach vacation with water sports and nightlife'),
  ('Kerala Backwaters Tour', 2, 2, 6, '2025-11-10', '2025-11-15', 'confirmed', 60000, 'Serene houseboat journey through Kerala backwaters'),
  ('Kashmir Winter Adventure', 3, 3, 10, '2026-01-05', '2026-01-11', 'planning', 120000, 'Experience snowfall and winter activities in Kashmir'),
  ('Rajasthan Heritage Tour', 4, 4, 12, '2025-11-20', '2025-11-27', 'confirmed', 100000, 'Explore royal palaces, forts and desert culture'),
  ('Himachal Trekking Expedition', 5, 5, 8, '2025-10-25', '2025-10-31', 'planning', 80000, 'Challenging treks through scenic Himalayan valleys');

-- Sample Group Members
INSERT INTO group_members (group_id, user_id)
VALUES
  (1, 1), (1, 2), (1, 3),
  (2, 2), (2, 4), (2, 5),
  (3, 3), (3, 1), (3, 5),
  (4, 4), (4, 2), (4, 3),
  (5, 5), (5, 1), (5, 4);

-- Sample Bookings
-- INSERT INTO bookings (user_id, group_id, hotel_id, check_in, check_out, total_price, status)
-- VALUES
--   (1, 1, 1, '2025-12-15', '2025-12-19', 20000, 'confirmed'),
--   (2, 2, 3, '2025-11-10', '2025-11-15', 30000, 'confirmed'),
--   (3, 3, 5, '2026-01-05', '2026-01-11', 42000, 'pending'),
--   (4, 4, 7, '2025-11-20', '2025-11-27', 56000, 'confirmed'),
--   (5, 5, 9, '2025-10-25', '2025-10-31', 39000, 'pending');

-- Run this SQL to update your bookings table structure

ALTER TABLE bookings 
ADD COLUMN payment_method VARCHAR(50) AFTER total_price,
ADD COLUMN advance_percentage DECIMAL(5,2) AFTER payment_method,
ADD COLUMN advance_amount DECIMAL(10,2) AFTER advance_percentage;

-- If the columns already exist, you can skip the ALTER TABLE command
-- Or drop and recreate the table:


DROP TABLE IF EXISTS bookings;

CREATE TABLE bookings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    hotel_id INT NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50),
    advance_percentage DECIMAL(5,2),
    advance_amount DECIMAL(10,2),
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (hotel_id) REFERENCES hotels(id)
);



-- Sample Reviews
INSERT INTO reviews (user_id, destination_id, hotel_id, rating, comment)
VALUES
  (1, 1, 1, 5, 'Amazing beachfront property! The sunset views were breathtaking.'),
  (2, 2, 3, 5, 'Authentic Kerala experience on the houseboat. Highly recommended!'),
  (3, 3, NULL, 4, 'Kashmir is truly paradise on earth. The landscapes are stunning.'),
  (4, 4, 7, 5, 'Felt like royalty in this heritage hotel. Worth every penny!'),
  (5, 5, NULL, 4, 'Great trekking routes and beautiful valleys. A must-visit for adventure lovers.');

-- Sample Tours
INSERT INTO tours (name, destination_id, description, image_url, price_per_person, duration_hours, guide_name, max_people)
VALUES
  ('Goa Water Sports Package', 1, 'Parasailing, jet skiing, and banana boat rides', 'https://images.unsplash.com/photo-1537519646099-335f5847d5a2?w=500', 2500, 4, 'Raju Naik', 15),
  ('Old Goa Heritage Walk', 1, 'Explore Portuguese churches and colonial architecture', 'https://images.unsplash.com/photo-1548013146-72479768bada?w=500', 800, 3, 'Maria Fernandes', 20),
  ('Munnar Tea Plantation Tour', 2, 'Visit tea factories and learn about tea processing', 'https://images.unsplash.com/photo-1587974928442-77dc3e0dba72?w=500', 1200, 5, 'Suresh Nair', 25),
  ('Alleppey Canoe Ride', 2, 'Narrow canal exploration through village backwaters', 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=500', 1500, 3, 'Thomas George', 12),
  ('Srinagar Shikara Ride', 3, 'Traditional boat ride on Dal Lake', 'https://images.unsplash.com/photo-1588411650768-a6160f2fc4d2?w=500', 1000, 2, 'Farooq Ahmad', 30),
  ('Gulmarg Gondola Ride', 3, 'Cable car to snow peaks with skiing options', 'https://images.unsplash.com/photo-1605540436563-5bca919ae766?w=500', 3500, 6, 'Imran Khan', 50),
  ('Jaipur City Palace Tour', 4, 'Guided tour of Amber Fort and City Palace', 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=500', 1800, 6, 'Rajesh Rathore', 30),
  ('Desert Safari Jaisalmer', 4, 'Camel safari with cultural program and dinner', 'https://images.unsplash.com/photo-1609137144813-7d9921338f24?w=500', 2800, 8, 'Mohan Singh', 20),
  ('Manali Solang Valley Tour', 5, 'Paragliding and adventure activities', 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=500', 4000, 5, 'Rakesh Thakur', 15),
  ('Shimla Heritage Walk', 5, 'Explore colonial architecture and Mall Road', 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=500', 800, 4, 'Anita Sharma', 25),
  ('Rishikesh River Rafting', 6, 'White water rafting on the Ganges', 'https://images.unsplash.com/photo-1600298881974-6be191ceeda1?w=500', 2200, 4, 'Arun Rawat', 20),
  ('Haridwar Temple Tour', 6, 'Visit ancient temples and attend Ganga Aarti', 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=500', 900, 5, 'Pandit Sharma', 40);

-- =====================================================
-- Useful Queries
-- =====================================================

-- View all destinations with hotel count
-- SELECT d.*, COUNT(h.id) as hotel_count 
-- FROM destinations d 
-- LEFT JOIN hotels h ON d.id = h.destination_id 
-- GROUP BY d.id;

-- View all groups with member count
-- SELECT tg.*, COUNT(gm.user_id) as member_count, d.name as destination_name
-- FROM travel_groups tg
-- LEFT JOIN group_members gm ON tg.id = gm.group_id
-- LEFT JOIN destinations d ON tg.destination_id = d.id
-- GROUP BY tg.id;

-- View user bookings with details
-- SELECT b.*, u.name as user_name, h.name as hotel_name, d.name as destination_name
-- FROM bookings b
-- JOIN users u ON b.user_id = u.id
-- LEFT JOIN hotels h ON b.hotel_id = h.id
-- LEFT JOIN destinations d ON h.destination_id = d.id;

-- View popular destinations by booking count
-- SELECT d.name, COUNT(b.id) as booking_count
-- FROM destinations d
-- JOIN hotels h ON d.id = h.destination_id
-- JOIN bookings b ON h.id = b.hotel_id
-- GROUP BY d.id
-- ORDER BY booking_count DESC;