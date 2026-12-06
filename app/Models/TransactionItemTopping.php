<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TransactionItemTopping extends Model
{
    protected $fillable = [
        'transaction_item_id',
        'topping_id',
        'topping_name',
        'portion_level',
        'quantity_used',
        'price',
    ];

    protected function casts(): array
    {
        return [
            'quantity_used' => 'decimal:3',
            'price' => 'decimal:2',
        ];
    }

    public function transactionItem(): BelongsTo
    {
        return $this->belongsTo(
            TransactionItem::class,
            'transaction_item_id'
        );
    }

    public function topping(): BelongsTo
    {
        return $this->belongsTo(Topping::class);
    }
}
