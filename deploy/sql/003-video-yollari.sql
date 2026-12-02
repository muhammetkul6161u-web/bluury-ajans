-- Eski video yollarını scripts/encode-videos.sh ile üretilen sürümlü dosyalara çevirir.
-- 002 daha önce çalıştırıldıysa yalnızca bu dosyayı çalıştırmanız yeterli (tekrar çalıştırmak zararsızdır).
-- Yedek: mysqldump bluury_db > ~/bluury_db-yedek-$(date +%F).sql
-- Çalıştırma: mysql bluury_db < deploy/sql/003-video-yollari.sql
SET NAMES utf8mb4;
UPDATE `Hero` SET `mediaUrl` = '/video/hero/hero-720.v1.h264.mp4'
  WHERE `mediaUrl` IN ('/ana-sayfa/gozde-video.mp4', '/ana sayfa/gözdevideo.mp4');
UPDATE `Testimonial` SET `mediaUrl` = '/video/referans1/referans1-540.v1.h264.mp4' WHERE `mediaUrl` = '/Referans/referans1.mp4';
UPDATE `Testimonial` SET `mediaUrl` = '/video/referans2/referans2-540.v1.h264.mp4' WHERE `mediaUrl` = '/Referans/referans2.mp4';
UPDATE `Testimonial` SET `mediaUrl` = '/video/referans3/referans3-540.v1.h264.mp4' WHERE `mediaUrl` = '/Referans/referans3.mp4';
SELECT 'Hero' AS tablo, mediaUrl FROM `Hero` UNION ALL SELECT 'Testimonial', mediaUrl FROM `Testimonial`;
