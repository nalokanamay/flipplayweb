<?php

namespace FlipPlay;

class Media
{
    protected string $title;
    protected string $creator;
    protected int $releaseYear;

    public function __construct(string $title, string $creator, int $releaseYear)
    {
        $this->title = $title;
        $this->creator = $creator;
        $this->releaseYear = $releaseYear;
    }

    public function getTitle(): string
    {
        return $this->title;
    }

    public function getInfo(): string
    {
        return "{$this->title} ({$this->releaseYear}) - oleh {$this->creator}";
    }
}