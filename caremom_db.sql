-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 01, 2025 at 01:00 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `caremom_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `aturan_forward_chaining`
--

CREATE TABLE `aturan_forward_chaining` (
  `id` int(11) NOT NULL,
  `kode_aturan` varchar(10) NOT NULL,
  `nama_aturan` varchar(255) NOT NULL,
  `kondisi` text NOT NULL,
  `aksi` text NOT NULL,
  `prioritas` int(11) DEFAULT 1,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `aturan_forward_chaining`
--

INSERT INTO `aturan_forward_chaining` (`id`, `kode_aturan`, `nama_aturan`, `kondisi`, `aksi`, `prioritas`, `status`, `created_at`) VALUES
(1, 'R001', 'Kebutuhan Dasar Trimester 1', '{\"trimester\": \"1\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen\": [\"Asam Folat\"]}', 3, 'active', '2025-09-29 11:52:10'),
(2, 'R002', 'Kebutuhan Dasar Trimester 2', '{\"trimester\": \"2\"}', '{\"kalori_tambahan\": 300, \"protein_tambahan\": 15, \"suplemen\": [\"Asam Folat\", \"Zat Besi\", \"Kalsium\"]}', 3, 'active', '2025-09-29 11:52:10'),
(3, 'R003', 'Kebutuhan Dasar Trimester 3', '{\"trimester\": \"3\"}', '{\"kalori_tambahan\": 450, \"protein_tambahan\": 25, \"suplemen\": [\"Asam Folat\", \"Zat Besi\", \"Kalsium\", \"Omega-3 (DHA)\"]}', 3, 'active', '2025-09-29 11:52:10'),
(4, 'R004', 'Anemia', '{\"riwayat_penyakit\": \"anemia\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [\"Zat Besi Dosis Tinggi\", \"Vitamin C\"], \"catatan\": \"Perbanyak konsumsi makanan kaya zat besi seperti daging merah dan sayuran hijau.\"}', 2, 'active', '2025-09-29 11:52:10'),
(5, 'R005', 'Hipertensi', '{\"riwayat_penyakit\": \"hipertensi\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [], \"catatan\": \"Batasi asupan garam, hindari makanan olahan, dan perbanyak makanan kaya kalium.\"}', 2, 'active', '2025-09-29 11:52:10'),
(6, 'R006', 'Diabetes Gestasional', '{\"riwayat_penyakit\": \"diabetes_gestasional\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [], \"catatan\": \"Batasi asupan gula sederhana, konsumsi karbohidrat kompleks (serat tinggi), dan pantau kadar gula darah secara teratur.\"}', 2, 'active', '2025-09-29 11:52:10'),
(7, 'R007', 'Mual dan Muntah (Trimester 1)', '{\"keluhan\": \"mual\", \"trimester\": \"1\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [\"Vitamin B6\"], \"catatan\": \"Makan dalam porsi SANGAT kecil tapi sering. Hindari makanan berbau tajam dan berminyak.\"}', 3, 'active', '2025-09-29 11:52:10'),
(8, 'R008', 'Sembelit', '{\"keluhan\": \"sembelit\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [], \"catatan\": \"Tingkatkan asupan serat harian (sayuran, buah, biji-bijian) dan pastikan minum air minimal 10 gelas.\"}', 3, 'active', '2025-09-29 11:52:10'),
(9, 'R009', 'IMT Kurang (Underweight)', '{\"imt\": \"<18.5\"}', '{\"kalori_tambahan\": 200, \"protein_tambahan\": 15, \"suplemen_tambahan\": [], \"catatan\": \"Fokus pada peningkatan berat badan yang sehat. Tambah porsi makan dan pilih makanan padat nutrisi.\"}', 2, 'active', '2025-09-29 11:52:10'),
(10, 'R010', 'IMT Obesitas', '{\"imt\": \">24.9\"}', '{\"kalori_tambahan\": -100, \"protein_tambahan\": 0, \"suplemen_tambahan\": [], \"catatan\": \"Pembatasan kenaikan berat badan. Konsumsi lebih banyak sayur, protein, dan batasi lemak jenuh.\"}', 2, 'active', '2025-09-29 11:52:10'),
(11, 'R011', 'Asupan Protein Rendah', '{\"asupan_protein\": \"rendah\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 20, \"suplemen_tambahan\": [], \"catatan\": \"Tingkatkan konsumsi sumber protein hewani (daging, ikan, telur) dan nabati.\"}', 3, 'active', '2025-09-29 11:52:10'),
(12, 'R012', 'Kehamilan Multipel', '{\"kondisi_khusus\": \"kehamilan_multipel\"}', '{\"kalori_tambahan\": 500, \"protein_tambahan\": 30, \"suplemen_tambahan\": [\"Zat Besi Dosis Tinggi\", \"Kalsium Dosis Tinggi\"], \"catatan\": \"Kebutuhan gizi sangat tinggi. Pantau ketat dengan dokter/ahli gizi.\"}', 1, 'active', '2025-09-29 11:52:10'),
(13, 'R013', 'Vegetarian/Vegan', '{\"kondisi_khusus\": \"vegetarian\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [\"Vitamin B12\", \"Omega-3 (DHA)\"], \"catatan\": \"Perhatikan sumber zat besi non-heme dan suplementasi B12 wajib.\"}', 3, 'active', '2025-09-29 11:52:10'),
(14, 'R014', 'Asupan Cairan Kurang', '{\"asupan_cairan\": \"<8\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [], \"catatan\": \"Tingkatkan asupan cairan minimal 10-12 gelas per hari untuk mencegah dehidrasi.\"}', 3, 'inactive', '2025-09-29 11:52:10'),
(21, 'R015', 'Kebutuhan Kalsium Tinggi', '{\"kondisi_khusus\": \"kebutuhan_kalsium_tinggi\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [\"Kalsium Dosis Tinggi\", \"Vitamin D\"], \"catatan\": \"Tingkatkan konsumsi susu, yogurt, keju, dan sayuran hijau untuk memenuhi kebutuhan kalsium.\"}', 2, 'active', '2025-10-01 09:18:34'),
(22, 'R016', 'Morning Sickness Berat', '{\"keluhan\": \"mual_berat\", \"trimester\": \"1\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [\"Vitamin B6\", \"Jahe\"], \"catatan\": \"Konsumsi makanan kecil dan sering, hindari makanan berlemak. Jahe dapat membantu mengurangi mual.\"}', 3, 'active', '2025-10-01 09:18:34'),
(23, 'R017', 'Heartburn/Asam Lambung', '{\"keluhan\": \"heartburn\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 0, \"suplemen_tambahan\": [], \"catatan\": \"Makan porsi kecil, hindari makanan pedas dan asam, jangan langsung tidur setelah makan.\"}', 3, 'active', '2025-10-01 09:18:34'),
(24, 'R018', 'Preeklampsia Risiko', '{\"riwayat_penyakit\": \"preeklampsia\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 10, \"suplemen_tambahan\": [\"Kalsium\", \"Magnesium\"], \"catatan\": \"Pantau tekanan darah secara teratur, batasi garam, dan konsumsi makanan kaya kalsium.\"}', 2, 'active', '2025-10-01 09:18:34'),
(25, 'R019', 'Anemia Defisiensi Besi', '{\"riwayat_penyakit\": \"anemia\", \"kondisi_khusus\": \"defisiensi_besi\"}', '{\"kalori_tambahan\": 0, \"protein_tambahan\": 5, \"suplemen_tambahan\": [\"Zat Besi Dosis Tinggi\", \"Vitamin C\"], \"catatan\": \"Konsumsi makanan kaya zat besi dengan vitamin C untuk meningkatkan penyerapan.\"}', 2, 'active', '2025-10-01 09:18:34');

-- --------------------------------------------------------

--
-- Table structure for table `data_diri`
--

CREATE TABLE `data_diri` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `nama_lengkap` varchar(100) NOT NULL,
  `usia` int(11) NOT NULL,
  `usia_kehamilan` int(11) NOT NULL,
  `trimester` enum('1','2','3') NOT NULL,
  `tinggi_badan` decimal(4,1) NOT NULL,
  `berat_badan_sebelum` decimal(4,1) NOT NULL,
  `berat_badan_sekarang` decimal(4,1) NOT NULL,
  `riwayat_kehamilan` enum('pertama','kedua','ketiga','keguguran','lainnya') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `data_diri`
--

INSERT INTO `data_diri` (`id`, `user_id`, `nama_lengkap`, `usia`, `usia_kehamilan`, `trimester`, `tinggi_badan`, `berat_badan_sebelum`, `berat_badan_sekarang`, `riwayat_kehamilan`, `created_at`) VALUES
(15, 4, 'salma', 31, 1, '1', 160.0, 55.0, 59.0, 'pertama', '2025-09-30 17:41:17'),
(29, 5, 'mimin', 31, 1, '1', 160.0, 55.0, 59.0, 'pertama', '2025-10-01 05:08:13'),
(30, 5, 'Maa', 31, 1, '1', 160.0, 58.0, 59.0, 'pertama', '2025-10-01 05:19:47'),
(31, 5, 'Maa', 31, 15, '2', 160.0, 56.0, 59.0, 'pertama', '2025-10-01 05:48:07'),
(32, 5, 'Maa', 31, 15, '2', 160.0, 56.0, 59.0, 'pertama', '2025-10-01 05:48:57'),
(33, 5, 'Maa', 31, 15, '2', 160.0, 56.0, 59.0, 'pertama', '2025-10-01 10:04:10');

-- --------------------------------------------------------

--
-- Table structure for table `kondisi_kesehatan`
--

CREATE TABLE `kondisi_kesehatan` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `data_diri_id` int(11) NOT NULL,
  `riwayat_penyakit` text DEFAULT NULL,
  `keluhan` text DEFAULT NULL,
  `alergi_makanan` text DEFAULT NULL,
  `alergi_suplemen` tinyint(1) DEFAULT 0,
  `kondisi_khusus` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `kondisi_kesehatan`
--

INSERT INTO `kondisi_kesehatan` (`id`, `user_id`, `data_diri_id`, `riwayat_penyakit`, `keluhan`, `alergi_makanan`, `alergi_suplemen`, `kondisi_khusus`, `created_at`) VALUES
(14, 5, 29, '', 'lemas', 'tidak_ada', 0, 'tidak_ada', '2025-10-01 05:08:13'),
(15, 5, 30, 'asma', 'heartburn', 'tidak_ada', 0, 'tidak_ada', '2025-10-01 05:19:47'),
(16, 5, 31, 'maag_gerd', 'lemas', 'tidak_ada', 0, 'intoleransi_laktosa', '2025-10-01 05:48:07'),
(17, 5, 32, 'diabetes_gestasional,maag_gerd', 'lemas', 'tidak_ada', 0, 'intoleransi_laktosa', '2025-10-01 05:48:57'),
(18, 5, 33, 'diabetes_gestasional', 'lemas', 'tidak_ada', 0, 'tidak_ada', '2025-10-01 10:04:10');

-- --------------------------------------------------------

--
-- Table structure for table `master_suplemen`
--

CREATE TABLE `master_suplemen` (
  `id` int(11) NOT NULL,
  `nama_suplemen` varchar(100) NOT NULL,
  `jenis` enum('vitamin','mineral','herbal') NOT NULL,
  `dosis_rekomendasi` varchar(100) NOT NULL,
  `manfaat` text NOT NULL,
  `kontraindikasi` text DEFAULT NULL,
  `status` enum('active','inactive') DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `master_suplemen`
--

INSERT INTO `master_suplemen` (`id`, `nama_suplemen`, `jenis`, `dosis_rekomendasi`, `manfaat`, `kontraindikasi`, `status`, `created_at`) VALUES
(1, 'Asam Folat', 'vitamin', '400-600 mcg/hari', 'Mencegah cacat tabung saraf pada janin', 'Dosis tinggi dapat menyebabkan mual', 'active', '2025-09-30 08:01:59'),
(2, 'Zat Besi', 'mineral', '30-60 mg/hari', 'Mencegah anemia pada ibu hamil', 'Dapat menyebabkan sembelit, minum dengan jus jeruk untuk penyerapan', 'active', '2025-09-30 08:01:59'),
(3, 'Kalsium', 'mineral', '1000-1300 mg/hari', 'Pembentukan tulang dan gigi janin', 'Dapat mengganggu penyerapan zat besi', 'active', '2025-09-30 08:01:59'),
(4, 'Vitamin D', 'vitamin', '600 IU/hari', 'Membantu penyerapan kalsium', 'Dosis tinggi dapat menyebabkan keracunan', 'active', '2025-09-30 08:01:59'),
(5, 'Omega-3 (DHA)', 'vitamin', '200-300 mg/hari', 'Perkembangan otak dan mata janin', 'Perhatikan sumber jika alergi ikan', 'active', '2025-09-30 08:01:59'),
(10, 'Vitamin B6', 'vitamin', '25-50 mg/hari', 'Mengurangi mual dan muntah pada trimester pertama', 'Dosis tinggi dapat menyebabkan neuropati', 'active', '2025-10-01 05:41:20'),
(11, 'Vitamin B12', 'vitamin', '2.6 mcg/hari', 'Pembentukan sel darah merah dan perkembangan saraf janin', 'Umumnya aman, monitor jika ada gangguan ginjal', 'active', '2025-10-01 05:41:20'),
(12, 'Magnesium', 'mineral', '350-400 mg/hari', 'Mencegah kram kaki dan pre-eklampsia', 'Dosis tinggi dapat menyebabkan diare', 'active', '2025-10-01 05:41:20'),
(13, 'Zinc', 'mineral', '11-12 mg/hari', 'Pertumbuhan sel dan perkembangan sistem imun janin', 'Dosis tinggi dapat mengganggu penyerapan tembaga', 'active', '2025-10-01 05:41:20'),
(14, 'Vitamin C', 'vitamin', '85 mg/hari', 'Meningkatkan penyerapan zat besi dan sistem imun', 'Dosis tinggi dapat menyebabkan batu ginjal', 'active', '2025-10-01 05:41:20'),
(15, 'Asam Folat', 'vitamin', '400-600 mcg/hari', 'Mencegah neural tube defects pada janin', 'Dosis tinggi dapat menyembunyikan defisiensi B12', 'active', '2025-10-01 10:13:34'),
(16, 'Zat Besi', 'mineral', '27-30 mg/hari', 'Mencegah anemia, mendukung pertumbuhan janin', 'Dapat menyebabkan konstipasi, konsumsi dengan vitamin C', 'active', '2025-10-01 10:13:34'),
(17, 'Kalsium', 'mineral', '1000-1300 mg/hari', 'Pembentukan tulang dan gigi janin', 'Dosis tinggi dapat mengganggu penyerapan zat besi', 'active', '2025-10-01 10:13:34'),
(18, 'Omega-3 (DHA)', '', '200-300 mg/hari', 'Perkembangan otak dan mata janin', 'Kualitas harus terjamin, hindari merkuri', 'active', '2025-10-01 10:13:34'),
(19, 'Vitamin D', 'vitamin', '600 IU/hari', 'Penyerapan kalsium, kesehatan tulang', 'Dosis tinggi dapat menyebabkan toksisitas', 'active', '2025-10-01 10:13:34');

-- --------------------------------------------------------

--
-- Table structure for table `pola_makan`
--

CREATE TABLE `pola_makan` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `data_diri_id` int(11) NOT NULL,
  `frekuensi_makan` varchar(50) NOT NULL,
  `jenis_makanan_utama` varchar(50) NOT NULL,
  `asupan_protein_harian` varchar(50) NOT NULL,
  `asupan_sayur_buah` varchar(50) NOT NULL,
  `asupan_susu` varchar(50) NOT NULL,
  `asupan_cairan` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `pola_makan`
--

INSERT INTO `pola_makan` (`id`, `user_id`, `data_diri_id`, `frekuensi_makan`, `jenis_makanan_utama`, `asupan_protein_harian`, `asupan_sayur_buah`, `asupan_susu`, `asupan_cairan`, `created_at`) VALUES
(14, 5, 29, '3', 'nasi', 'rendah', 'jarang', 'tidak', 2, '2025-10-01 05:08:13'),
(15, 5, 30, '3', 'nasi', 'sedang', 'jarang', 'jarang', 8, '2025-10-01 05:19:47'),
(16, 5, 31, '3', 'roti', 'sedang', 'sering', 'jarang', 9, '2025-10-01 05:48:07'),
(17, 5, 32, '3', 'roti', 'sedang', 'sering', 'jarang', 9, '2025-10-01 05:48:57'),
(18, 5, 33, '5+', 'nasi', 'sedang', 'jarang', 'jarang', 8, '2025-10-01 10:04:10');

-- --------------------------------------------------------

--
-- Table structure for table `recommendations`
--

CREATE TABLE `recommendations` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `data_input` text NOT NULL,
  `rekomendasi_gizi` text NOT NULL,
  `created_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `rekomendasi`
--

CREATE TABLE `rekomendasi` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `data_diri_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `rekomendasi_gizi` text DEFAULT NULL,
  `rekomendasi_suplemen` text DEFAULT NULL,
  `catatan` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `rekomendasi`
--

INSERT INTO `rekomendasi` (`id`, `user_id`, `data_diri_id`, `created_at`, `rekomendasi_gizi`, `rekomendasi_suplemen`, `catatan`) VALUES
(1, 5, 29, '2025-10-01 05:08:13', '{}', '[]', 'Terjadi kesalahan tak terduga dalam memproses rekomendasi'),
(2, 5, 30, '2025-10-01 05:19:47', '{}', '[]', 'Terjadi kesalahan tak terduga dalam memproses rekomendasi'),
(3, 5, 31, '2025-10-01 05:48:07', '{\"kalori\": 2200.0, \"protein\": 67.0, \"karbohohidrat\": 340.0, \"lemak\": 67.0, \"zat_besi\": 27.0, \"kalsium\": 1300.0, \"asam_folat\": 600.0, \"vitamin_d\": 600.0}', '[\"Asam Folat\"]', 'Rekomendasi dasar berdasarkan standar AKG 2023'),
(4, 5, 32, '2025-10-01 05:48:57', '{\"kalori\": 2200.0, \"protein\": 67.0, \"karbohohidrat\": 340.0, \"lemak\": 67.0, \"zat_besi\": 27.0, \"kalsium\": 1300.0, \"asam_folat\": 600.0, \"vitamin_d\": 600.0}', '[\"Asam Folat\"]', 'Rekomendasi dasar berdasarkan standar AKG 2023'),
(5, 5, 33, '2025-10-01 10:04:10', '{\"kalori\": 2200.0, \"protein\": 67.0, \"karbohohidrat\": 340.0, \"lemak\": 67.0, \"zat_besi\": 27.0, \"kalsium\": 1300.0, \"asam_folat\": 600.0, \"vitamin_d\": 600.0}', '[\"Asam Folat\"]', 'Rekomendasi dasar berdasarkan standar AKG 2023');

-- --------------------------------------------------------

--
-- Table structure for table `standar_kebutuhan_gizi`
--

CREATE TABLE `standar_kebutuhan_gizi` (
  `id` int(11) NOT NULL,
  `trimester` enum('1','2','3') NOT NULL,
  `kalori` decimal(10,2) NOT NULL,
  `protein` decimal(10,2) NOT NULL,
  `karbohidrat` decimal(10,2) NOT NULL,
  `lemak` decimal(10,2) NOT NULL,
  `zat_besi` decimal(10,2) NOT NULL,
  `kalsium` decimal(10,2) NOT NULL,
  `asam_folat` decimal(10,2) NOT NULL,
  `vitamin_d` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `standar_kebutuhan_gizi`
--

INSERT INTO `standar_kebutuhan_gizi` (`id`, `trimester`, `kalori`, `protein`, `karbohidrat`, `lemak`, `zat_besi`, `kalsium`, `asam_folat`, `vitamin_d`, `created_at`) VALUES
(1, '1', 2200.00, 67.00, 340.00, 67.00, 27.00, 1300.00, 600.00, 600.00, '2025-09-29 11:52:10'),
(2, '2', 2500.00, 82.00, 380.00, 72.00, 27.00, 1300.00, 600.00, 600.00, '2025-09-29 11:52:10'),
(3, '3', 2650.00, 92.00, 410.00, 77.00, 27.00, 1300.00, 600.00, 600.00, '2025-09-29 11:52:10');

-- --------------------------------------------------------

--
-- Table structure for table `system_logs`
--

CREATE TABLE `system_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `action` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `system_logs`
--

INSERT INTO `system_logs` (`id`, `user_id`, `action`, `description`, `ip_address`, `created_at`) VALUES
(1, 1, 'toggle_user', 'deactivated user ID: 2', '127.0.0.1', '2025-10-01 05:46:06');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('user','admin') DEFAULT 'user',
  `is_active` tinyint(1) DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `last_login` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `email`, `password`, `role`, `is_active`, `created_at`, `updated_at`, `last_login`) VALUES
(1, 'admin', 'admin@caremom.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 1, '2025-09-30 08:01:59', '2025-10-01 09:46:32', '2025-10-01 09:46:32'),
(2, 'testuser_1759226696155', 'test1759226696155@example.com', '$2y$10$yX8QDnnRLFNW7792i85O4eRaZ5Rf2nJbzJWu/MK5s1obTPaQ4P1Lm', 'user', 0, '2025-09-30 10:04:56', '2025-10-01 05:46:06', NULL),
(3, 'salma', 'salma.jannah@mhs.unsoed.ac.id', '$2y$10$O2Fjd9pc86sb8oox4IXOLe9AYXblePpmqLDssIJNrOk2sCWRibUzS', 'user', 1, '2025-09-30 10:26:57', '2025-09-30 10:26:57', NULL),
(4, 'adjeng', 'salmafaizatuljannah@gmail.com', '$2y$10$5w81EXAG7X7XLtGMF5ksHeNBUALiXiVzkJKa93jKihAK/MGfSKNDi', 'user', 1, '2025-09-30 10:37:02', '2025-09-30 10:37:02', NULL),
(5, 'maa', 'a@b.com', '$2b$12$8ShrQ0APTmJ/mQ9FYMSvyegHCJZFW9VBuHo.v6/UMdZ4emqMox3Z.', 'user', 1, '2025-10-01 03:40:24', '2025-10-01 03:40:24', NULL);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `aturan_forward_chaining`
--
ALTER TABLE `aturan_forward_chaining`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `kode_aturan` (`kode_aturan`);

--
-- Indexes for table `data_diri`
--
ALTER TABLE `data_diri`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_data_diri_user_id` (`user_id`);

--
-- Indexes for table `kondisi_kesehatan`
--
ALTER TABLE `kondisi_kesehatan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `data_diri_id` (`data_diri_id`);

--
-- Indexes for table `master_suplemen`
--
ALTER TABLE `master_suplemen`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `pola_makan`
--
ALTER TABLE `pola_makan`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `data_diri_id` (`data_diri_id`);

--
-- Indexes for table `recommendations`
--
ALTER TABLE `recommendations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `rekomendasi`
--
ALTER TABLE `rekomendasi`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `data_diri_id` (`data_diri_id`),
  ADD KEY `idx_rekomendasi_user_id` (`user_id`),
  ADD KEY `idx_rekomendasi_created_at` (`created_at`);

--
-- Indexes for table `standar_kebutuhan_gizi`
--
ALTER TABLE `standar_kebutuhan_gizi`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `trimester` (`trimester`);

--
-- Indexes for table `system_logs`
--
ALTER TABLE `system_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `created_at` (`created_at`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `aturan_forward_chaining`
--
ALTER TABLE `aturan_forward_chaining`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=38;

--
-- AUTO_INCREMENT for table `data_diri`
--
ALTER TABLE `data_diri`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT for table `kondisi_kesehatan`
--
ALTER TABLE `kondisi_kesehatan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `master_suplemen`
--
ALTER TABLE `master_suplemen`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT for table `pola_makan`
--
ALTER TABLE `pola_makan`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `recommendations`
--
ALTER TABLE `recommendations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `rekomendasi`
--
ALTER TABLE `rekomendasi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `standar_kebutuhan_gizi`
--
ALTER TABLE `standar_kebutuhan_gizi`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `system_logs`
--
ALTER TABLE `system_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `data_diri`
--
ALTER TABLE `data_diri`
  ADD CONSTRAINT `data_diri_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `kondisi_kesehatan`
--
ALTER TABLE `kondisi_kesehatan`
  ADD CONSTRAINT `kondisi_kesehatan_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `kondisi_kesehatan_ibfk_2` FOREIGN KEY (`data_diri_id`) REFERENCES `data_diri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `pola_makan`
--
ALTER TABLE `pola_makan`
  ADD CONSTRAINT `pola_makan_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `pola_makan_ibfk_2` FOREIGN KEY (`data_diri_id`) REFERENCES `data_diri` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `recommendations`
--
ALTER TABLE `recommendations`
  ADD CONSTRAINT `recommendations_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rekomendasi`
--
ALTER TABLE `rekomendasi`
  ADD CONSTRAINT `rekomendasi_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `rekomendasi_ibfk_2` FOREIGN KEY (`data_diri_id`) REFERENCES `data_diri` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
