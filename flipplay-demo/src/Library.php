<?php

namespace FlipPlay;

class Library
{
    /** @var Media[] */
    private array $items = [];

    public function addMedia(Media $media): void
    {
        $this->items[] = $media;
    }

    public function listAvailableMedia(): void
    {
        echo "=== DAFTAR MEDIA DI FLIPPLAY LIBRARY ===" . PHP_EOL;
        if (empty($this->items)) {
            echo "Belum ada media tersedia." . PHP_EOL;
            return;
        }

        foreach ($this->items as $index => $media) {
            echo ($index + 1) . ". " . $media->getInfo() . PHP_EOL;
        }
    }

    public function searchByTitle(string $keyword): ?Media
    {
        foreach ($this->items as $media) {
            if (stripos($media->getTitle(), $keyword) !== false) {
                return $media;
            }
        }
        return null;
    }
}