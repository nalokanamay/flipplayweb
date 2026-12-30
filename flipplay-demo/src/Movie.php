<?php

namespace FlipPlay;

class Movie extends Media
{
    private int $durationMinutes;

    public function __construct(string $title, string $director, int $releaseYear, int $durationMinutes)
    {
        parent::__construct($title, $director, $releaseYear);
        $this->durationMinutes = $durationMinutes;
    }

    public function getInfo(): string
    {
        return "[FILM] " . parent::getInfo() . " | Durasi: {$this->durationMinutes} menit";
    }
}