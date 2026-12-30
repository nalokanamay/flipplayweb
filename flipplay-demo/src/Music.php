<?php

namespace FlipPlay;

class Music extends Media
{
    private string $genre;

    public function __construct(string $title, string $artist, int $releaseYear, string $genre)
    {
        parent::__construct($title, $artist, $releaseYear);
        $this->genre = $genre;
    }

    public function getInfo(): string
    {
        return "[MUSIK] " . parent::getInfo() . " | Genre: {$this->genre}";
    }
}