<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;
use Illuminate\Support\Facades\Route;

// Public
Route::apiResource('media', MediaController::class)->only(['index', 'show']);

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// Protected
Route::middleware('auth:api')->group(function () {
    Route::get('users/{user}/collection', [UserCollectionController::class, 'show']);
    Route::post('users/{user}/collection', [UserCollectionController::class, 'addToCollection']);
    Route::delete('users/{user}/collection/{medium}', [UserCollectionController::class, 'removeFromCollection']);

    // Creator Studio: seluruh CRUD hanya untuk role creator
    Route::prefix('creator')->middleware('role:creator')->group(function () {
        Route::get('media', [MediaController::class, 'mine']);
        Route::get('media/{medium}', [MediaController::class, 'studioShow']);
        Route::post('media', [MediaController::class, 'store']);
        Route::match(['put', 'patch'], 'media/{medium}', [MediaController::class, 'update']);
        Route::delete('media/{medium}', [MediaController::class, 'destroy']);
        Route::patch('media/{medium}/archive', [MediaController::class, 'archive']);
        Route::patch('media/{medium}/restore', [MediaController::class, 'restore']);
    });
});
