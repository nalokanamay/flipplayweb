<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once 'src/Media.php';
require_once 'src/Movie.php';
require_once 'src/Music.php';
require_once 'src/Library.php';

use FlipPlay\Movie;
use FlipPlay\Music;
use FlipPlay\Library;

$dataFile = __DIR__ . '/media_data.json';

if (!file_exists($dataFile)) {
    $initialData = [
        [
            "id" => 1,
            "title" => "Interstellar",
            "type" => "FILM",
            "creator" => "Christopher Nolan",
            "year" => 2014,
            "durationOrGenre" => 169,
            "extra" => "169 menit • Sci-Fi / Adventure",
            "rating" => "98% Cocok",
            "accent" => "#1D4ED8"
        ],
        [
            "id" => 2,
            "title" => "Dune: Part Two",
            "type" => "FILM",
            "creator" => "Denis Villeneuve",
            "year" => 2024,
            "durationOrGenre" => 166,
            "extra" => "166 menit • Sci-Fi / Action",
            "rating" => "97% Cocok",
            "accent" => "#B45309"
        ],
        [
            "id" => 3,
            "title" => "Bohemian Rhapsody",
            "type" => "MUSIK",
            "creator" => "Queen",
            "year" => 1975,
            "durationOrGenre" => "Rock",
            "extra" => "Genre: Rock",
            "rating" => "99% Cocok",
            "accent" => "#7C3AED"
        ],
        [
            "id" => 4,
            "title" => "Sepatu",
            "type" => "MUSIK",
            "creator" => "Tulus",
            "year" => 2014,
            "durationOrGenre" => "Pop",
            "extra" => "Genre: Pop",
            "rating" => "95% Cocok",
            "accent" => "#059669"
        ]
    ];
    file_put_contents($dataFile, json_encode($initialData, JSON_PRETTY_PRINT));
}

$catalog = json_decode(file_get_contents($dataFile), true);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    $title = trim($input['title'] ?? '');
    $type = strtoupper(trim($input['type'] ?? 'FILM'));
    $creator = trim($input['creator'] ?? '');
    $year = (int)($input['year'] ?? date('Y'));
    $detail = trim($input['detail'] ?? '');

    if ($title === '' || $creator === '' || $detail === '') {
        http_response_code(400);
        echo json_encode(["error" => "Semua field wajib diisi!"]);
        exit;
    }

    $accents = ['#E50914', '#1D4ED8', '#7C3AED', '#059669', '#D97706', '#DB2777'];
    $randomAccent = $accents[array_rand($accents)];

    $newItem = [
        "id" => time(),
        "title" => $title,
        "type" => $type,
        "creator" => $creator,
        "year" => $year,
        "durationOrGenre" => $type === 'FILM' ? (int)$detail : $detail,
        "extra" => $type === 'FILM' ? ((int)$detail . " menit") : ("Genre: " . $detail),
        "rating" => "96% Cocok",
        "accent" => $randomAccent
    ];

    array_unshift($catalog, $newItem);
    file_put_contents($dataFile, json_encode($catalog, JSON_PRETTY_PRINT));
}

try {
    $library = new Library();
    $response = [];

    foreach ($catalog as $item) {
        if ($item['type'] === 'FILM') {
            $obj = new Movie(
                $item['title'],
                $item['creator'],
                (int)$item['year'],
                (int)$item['durationOrGenre']
            );
        } else {
            $obj = new Music(
                $item['title'],
                $item['creator'],
                (int)$item['year'],
                (string)$item['durationOrGenre']
            );
        }

        if (method_exists($library, 'addMedia')) {
            $library->addMedia($obj);
        } elseif (method_exists($library, 'tambahMedia')) {
            $library->tambahMedia($obj);
        }

        $infoText = method_exists($obj, 'getInfo')
            ? $obj->getInfo()
            : ($item['title'] . " - " . $item['creator']);

        $response[] = [
            "id" => $item['id'],
            "title" => $item['title'],
            "type" => $item['type'],
            "creator" => $item['creator'],
            "year" => $item['year'],
            "extra" => $item['extra'],
            "rating" => $item['rating'],
            "accent" => $item['accent'],
            "oopInfo" => $infoText
        ];
    }

    echo json_encode($response);
} catch (Throwable $e) {
    echo json_encode(["error" => "PHP Error: " . $e->getMessage()]);
}