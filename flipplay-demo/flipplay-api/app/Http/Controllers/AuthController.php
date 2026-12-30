<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterRequest;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    private function jwtGuard(): JWTGuard
    {
        /** @var JWTGuard $guard */
        $guard = auth('api');

        return $guard;
    }

    public function register(RegisterRequest $request)
    {
        $data = $request->safe()->only(['name', 'email', 'password']);
        // role tidak diambil dari request: pendaftar selalu "user"
        $user = User::create($data)->refresh();

        return response()->json(['message' => 'Registrasi berhasil', 'user' => $user], 201);
    }

    public function login(LoginRequest $request)
    {
        $data = $request->validated();
        $guard = $this->jwtGuard();

        if (! $token = $guard->attempt($data)) {
            return response()->json(['message' => 'Email atau password salah'], 401);
        }

        return response()->json(['message' => 'Login berhasil', 'user' => $guard->user(), 'token' => $token]);
    }

    public function me()
    {
        return response()->json(['user' => $this->jwtGuard()->user()]);
    }

    public function logout()
    {
        $this->jwtGuard()->logout();

        return response()->json(['message' => 'Logout berhasil']);
    }
}
