'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Search, Package } from 'lucide-react';
import type { InventoryItem, Ingredient } from '@/types';
import { getAllUnits } from '@/lib/units';

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    ingredient_id: 0,
    quantity: 0,
    unit: 'g',
  });

  useEffect(() => {
    fetchInventory();
    fetchIngredients();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/inventory');
      const data = await response.json();
      setInventory(data.data || []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchIngredients = async () => {
    try {
      const response = await fetch('/api/ingredients');
      const data = await response.json();
      setIngredients(data.data || []);
    } catch (error) {
      console.error('Error fetching ingredients:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.ingredient_id || formData.quantity <= 0) {
      alert('Please select an ingredient and enter a valid quantity');
      return;
    }

    try {
      const response = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchInventory();
        setShowAddForm(false);
        setFormData({ ingredient_id: 0, quantity: 0, unit: 'g' });
      } else {
        alert('Failed to add inventory item');
      }
    } catch (error) {
      console.error('Error adding inventory item:', error);
      alert('Failed to add inventory item');
    }
  };

  const handleUpdate = async (item: InventoryItem, newQuantity: number) => {
    if (newQuantity < 0) return;

    try {
      const response = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ingredient_id: item.ingredient_id,
          quantity: newQuantity,
          unit: item.unit,
        }),
      });

      if (response.ok) {
        await fetchInventory();
      }
    } catch (error) {
      console.error('Error updating inventory:', error);
    }
  };

  const handleDelete = async (ingredientId: number) => {
    if (!confirm('Remove this item from inventory?')) return;

    try {
      const response = await fetch(`/api/inventory?ingredient_id=${ingredientId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchInventory();
      } else {
        alert('Failed to delete inventory item');
      }
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      alert('Failed to delete inventory item');
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.ingredient?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const availableIngredients = ingredients.filter(
    ing => !inventory.some(inv => inv.ingredient_id === ing.id)
  );

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Inventory</h1>
          <p className="text-muted-foreground mt-1">
            Track what ingredients you have in stock
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Ingredient
        </button>
      </div>

      {/* Add Form */}
      {showAddForm && (
        <div className="card mb-6">
          <div className="card-header">
            <h2 className="card-title">Add to Inventory</h2>
          </div>
          <div className="card-content">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Ingredient
                </label>
                <select
                  value={formData.ingredient_id}
                  onChange={(e) => setFormData({ ...formData, ingredient_id: parseInt(e.target.value) })}
                  className="select w-full"
                  required
                >
                  <option value={0}>Select an ingredient</option>
                  {availableIngredients.map(ing => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) })}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Unit
                  </label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="select w-full"
                  >
                    {getAllUnits().map(unit => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-2">
                <button type="submit" className="btn-primary">
                  Add to Inventory
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search inventory..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input pl-10 w-full"
        />
      </div>

      {/* Inventory List */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading inventory...</p>
        </div>
      ) : filteredInventory.length === 0 ? (
        <div className="text-center py-12">
          <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">
            {searchQuery ? 'No matching items found' : 'Your inventory is empty'}
          </p>
          {!searchQuery && (
            <button onClick={() => setShowAddForm(true)} className="btn-primary">
              Add Your First Item
            </button>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInventory.map(item => (
            <div key={item.id} className="card">
              <div className="card-content pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">
                      {item.ingredient?.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Last updated: {new Date(item.last_updated).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(item.ingredient_id)}
                    className="text-destructive hover:text-destructive/80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdate(item, item.quantity - 1)}
                    className="btn-outline p-2 h-8 w-8"
                    disabled={item.quantity <= 0}
                  >
                    -
                  </button>
                  <div className="flex-1 text-center">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.quantity}
                      onChange={(e) => handleUpdate(item, parseFloat(e.target.value) || 0)}
                      className="input text-center w-full"
                    />
                  </div>
                  <button
                    onClick={() => handleUpdate(item, item.quantity + 1)}
                    className="btn-outline p-2 h-8 w-8"
                  >
                    +
                  </button>
                  <span className="text-sm font-medium min-w-[3rem]">
                    {item.unit}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Made with Bob
