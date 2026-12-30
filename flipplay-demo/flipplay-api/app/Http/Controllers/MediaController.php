<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMediaRequest;
use App\Http\Requests\UpdateMediaRequest;
use App\Http\Resources\MediaResource;
use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class MediaController extends Controller
{
    public function index(Request $request)
    {
        // katalog publik hanya menampilkan media aktif
        $query = Media::where('status', 'active');

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%');
        }

        $media = $query->latest('id')->paginate(10);
        return MediaResource::collection($media);
    }

    // daftar konten milik creator (dan data lama tanpa pemilik)
    public function mine(Request $request)
    {
        $request->validate(['status' => 'nullable|in:active,archived']);
        $id = auth('api')->id();
        $media = Media::where(fn ($q) => $q->where('user_id', $id)->orWhereNull('user_id'))
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->latest('id')->paginate(10);

        return MediaResource::collection($media);
    }

    public function archive(Media $medium)
    {
        $this->checkOwner($medium);
        $medium->update(['status' => 'archived']);
        return new MediaResource($medium);
    }

    public function restore(Media $medium)
    {
        $this->checkOwner($medium);
        $medium->update(['status' => 'active']);
        return new MediaResource($medium);
    }

    public function studioShow(Media $medium)
    {
        $this->checkOwner($medium);

        return new MediaResource($medium);
    }

    public function store(StoreMediaRequest $request)
    {
        $data = $request->safe()->except('cover');
        $data['user_id'] = $request->user()->id;
        if ($request->hasFile('cover')) {
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
        }
        $media = Media::create($data);
        return (new MediaResource($media))->response()->setStatusCode(201);
    }

    public function show(Media $medium)
    {
        abort_if($medium->status === 'archived', 404, 'Media tidak ditemukan');
        return new MediaResource($medium);
    }

    public function update(UpdateMediaRequest $request, Media $medium)
    {
        $this->checkOwner($medium);
        $data = $request->safe()->except('cover');
        if ($request->hasFile('cover')) {
            $old = $medium->cover_path;
            $data['cover_path'] = $request->file('cover')->store('covers', 'public');
            if ($old) Storage::disk('public')->delete($old);
        }
        $medium->update($data);
        return new MediaResource($medium);
    }

    public function destroy(Media $medium)
    {
        $this->checkOwner($medium);
        if ($medium->cover_path) Storage::disk('public')->delete($medium->cover_path);
        $medium->delete();
        return response()->json(['message' => 'Media berhasil dihapus dari FlipPlay'], 200);
    }

    // creator hanya boleh mengubah miliknya (atau data lama tanpa pemilik)
    private function checkOwner(Media $media): void
    {
        $user = auth('api')->user();
        abort_if($media->user_id && $media->user_id !== $user->id, 403, 'Konten ini milik creator lain');
    }
}
