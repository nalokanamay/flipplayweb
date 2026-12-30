<?php

namespace FlipPlay;

class User
{
    private string $username;
    /** @var Media[] */
    private array $myCollection = [];

    public function __construct(string $username)
    {
        $this->username = $username;
    }

    public function getUsername(): string
    {
        return $this->username;
    }

    public function addToCollection(Media $media): void
    {
        $this->myCollection[] = $media;
        echo "-> '{$media->getTitle()}' berhasil ditambahkan ke koleksi {$this->username}." . PHP_EOL;
    }

    public function showCollection(): void
    {
        echo "=== KOLEKSI MEDIA MILIK " . strtoupper($this->username) . " ===" . PHP_EOL;
        if (empty($this->myCollection)) {
            echo "Koleksi masih kosong." . PHP_EOL;
            return;
        }

        foreach ($this->myCollection as $index => $media) {
            echo ($index + 1) . ". " . $media->getInfo() . PHP_EOL;
        }
    }
}