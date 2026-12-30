<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $mediaId = $this->route('medium')?->id ?? $this->route('media');

        return [
            'cover' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'status' => 'prohibited',
            'title' => 'sometimes|required|string|max:255|unique:media,title,' . $mediaId,
            'type' => 'sometimes|required|string|max:100',
            'genre' => 'sometimes|required|string|max:100',
            'release_year' => 'sometimes|nullable|integer|min:1900|max:2030',
        ];
    }
}
