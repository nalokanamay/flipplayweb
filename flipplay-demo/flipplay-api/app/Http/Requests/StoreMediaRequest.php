<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'cover' => 'nullable|image|mimes:jpg,jpeg,png,webp|max:2048',
            'status' => 'prohibited',
            'title' => 'required|string|max:255|unique:media,title',
            'type' => 'required|string|max:100',
            'genre' => 'required|string|max:100',
            'release_year' => 'nullable|integer|min:1900|max:2030',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Judul media wajib diisi',
            'title.unique' => 'Judul media sudah terdaftar di FlipPlay',
            'type.required' => 'Jenis media wajib diisi',
            'genre.required' => 'Genre media wajib diisi',
        ];
    }
}
