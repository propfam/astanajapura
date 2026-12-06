<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ToppingPortion extends Model
{
    protected $fillable = [
        'topping_id',
        'portion_level',
        'multiplier',
    ];

    protected function casts(): array
    {
        return [
            'multiplier' => 'decimal:2',
        ];
    }

    public function topping(): BelongsTo
    {
        return $this->belongsTo(Topping::class);
    }
}
