<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\LivreController;

Route::apiResource('livres', LivreController::class);
