<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    protected $table = 'media';

    protected $fillable = [
        'title',
        'type',
        'genre',
        'release_year',
        'user_id',
        'cover_path',
        'status',
    ];

    protected $attributes = ['status' => 'active'];

    public function users()
    {
        return $this->belongsToMany(User::class, 'media_user')->withTimestamps();
    }
}