<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Topping extends Model
{
    protected $fillable = [
        'name',
        'extra_price',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'extra_price' => 'decimal:2',
            'is_active' => 'boolean',
        ];
    }

    public function recipeItems(): HasMany
    {
        return $this->hasMany(
            ToppingRecipeItem::class,
            'topping_id'
        );
    }

    public function portions(): HasMany
    {
        return $this->hasMany(
            ToppingPortion::class,
            'topping_id'
        );
    }

    public function transactionItemToppings(): HasMany
    {
        return $this->hasMany(
            TransactionItemTopping::class,
            'topping_id'
        );
    }
}
