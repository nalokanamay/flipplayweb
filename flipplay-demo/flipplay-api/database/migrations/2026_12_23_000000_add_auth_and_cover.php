<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $t) => $t->string('role')->default('user'));
        Schema::table('media', function (Blueprint $t) {
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->string('cover_path')->nullable();
        });
    }
    public function down(): void
    {
        Schema::table('media', function (Blueprint $t) {
            $t->dropConstrainedForeignId('user_id');
            $t->dropColumn('cover_path');
        });
        Schema::table('users', fn (Blueprint $t) => $t->dropColumn('role'));
    }
};
