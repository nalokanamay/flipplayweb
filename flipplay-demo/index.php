<?php

require_once 'src/Media.php';
require_once 'src/Movie.php';
require_once 'src/Music.php';
require_once 'src/Library.php';
require_once 'src/User.php';

use FlipPlay\Movie;
use FlipPlay\Music;
use FlipPlay\Library;
use FlipPlay\User;

// Inisialisasi sistem FlipPlay dan User
$library = new Library();
$user = new User("Raka");

// 1. Menambahkan media ke dalam library
$movie1 = new Movie("Interstellar", "Christopher Nolan", 2014, 169);
$movie2 = new Movie("Inception", "Christopher Nolan", 2010, 148);
$music1 = new Music("Bohemian Rhapsody", "Queen", 1975, "Rock");
$music2 = new Music("Sepatu", "Tulus", 2014, "Pop");

$library->addMedia($movie1);
$library->addMedia($movie2);
$library->addMedia($music1);
$library->addMedia($music2);

// 2. Menampilkan daftar media yang tersedia
$library->listAvailableMedia();
echo PHP_EOL;

// 3 & 4. Mencari media berdasarkan judul & menampilkan informasi detailnya
$keyword = "Interstellar";
echo "=== MENCARI MEDIA: '{$keyword}' ===" . PHP_EOL;
$foundMedia = $library->searchByTitle($keyword);

if ($foundMedia !== null) {
    echo "Media ditemukan! Detail informasi:" . PHP_EOL;
    echo $foundMedia->getInfo() . PHP_EOL;
} else {
    echo "Media dengan judul '{$keyword}' tidak ditemukan." . PHP_EOL;
}
echo PHP_EOL;

// 5. Menambahkan & menampilkan koleksi media milik pengguna
echo "=== AKTIVITAS KOLEKSI PENGGUNA ===" . PHP_EOL;
if ($foundMedia !== null) {
    $user->addToCollection($foundMedia);
}
$user->addToCollection($music2);
echo PHP_EOL;

$user->showCollection();