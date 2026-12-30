<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles)
    {
        if (! in_array($request->user()?->role, $roles, true)) {
            return response()->json(['message' => 'Kamu tidak punya akses untuk aksi ini'], 403);
        }

        return $next($request);
    }
}
