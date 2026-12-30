<?php

namespace App\Http\Controllers;

use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;

class UserCollectionController extends Controller
{
    public function show(User $user)
    {
        abort_unless(auth('api')->id() === $user->id, 403, 'Bukan koleksimu');
        $user->load(['media' => fn ($q) => $q->where('status', 'active')]);
        return new UserResource($user);
    }

    public function addToCollection(Request $request, User $user)
    {
        abort_unless(auth('api')->id() === $user->id, 403, 'Bukan koleksimu');
        $request->validate([
            'media_id' => 'required|exists:media,id,status,active',
        ]);

        if ($user->media()->where('media_id', $request->media_id)->exists()) {
            return response()->json([
                'message' => 'Media sudah ada di koleksi pengguna'
            ], 409);
        }

        $user->media()->attach($request->media_id);

        return response()->json([
            'message' => 'Media berhasil ditambahkan ke koleksi'
        ], 200);
    }

    public function removeFromCollection(User $user, Media $medium)
    {
        abort_unless(auth('api')->id() === $user->id, 403, 'Bukan koleksimu');
        if (!$user->media()->where('media_id', $medium->id)->exists()) {
            return response()->json([
                'message' => 'Media tidak ditemukan di koleksi pengguna'
            ], 404);
        }

        $user->media()->detach($medium->id);

        return response()->json([
            'message' => 'Media berhasil dihapus dari koleksi'
        ], 200);
    }
}