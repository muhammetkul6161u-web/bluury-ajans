-- Marka adı düzeltmesi: veritabanındaki hatalı "Bluury" yazımını "Blurry" yapar.
-- Çalıştırma (sunucuda): mysql -u <kullanici> -p bluury_db < deploy/sql/001-marka-adi.sql
-- Not: veritabanı adı (bluury_db) altyapı tanımlayıcısıdır, değiştirilmez.
-- Önce yedek alın: mysqldump -u <kullanici> -p bluury_db > ~/bluury_db-yedek.sql

UPDATE Hero  SET title = REPLACE(REPLACE(title, 'BLUURY', 'BLURRY'), 'Bluury', 'Blurry'),
                 subtitle = REPLACE(REPLACE(subtitle, 'BLUURY', 'BLURRY'), 'Bluury', 'Blurry');
UPDATE About SET content = REPLACE(content, 'Bluury', 'Blurry'),
                 title = REPLACE(title, 'Bluury', 'Blurry');
UPDATE GoogleSetting SET placeName = REPLACE(placeName, 'Bluury', 'Blurry');
UPDATE GoogleReview  SET text = REPLACE(text, 'Bluury', 'Blurry');
UPDATE Setting       SET footerText = REPLACE(footerText, 'Bluury', 'Blurry') WHERE footerText IS NOT NULL;
