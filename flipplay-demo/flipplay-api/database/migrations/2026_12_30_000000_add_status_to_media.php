<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // data lama otomatis berstatus active
        Schema::table('media', fn (Blueprint $t) => $t->string('status')->default('active'));
    }
    public function down(): void
    {
        Schema::table('media', fn (Blueprint $t) => $t->dropColumn('status'));
    }
};
