'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, ShoppingCart, Trash2, CheckCircle2, Circle } from 'lucide-react';
import type { ShoppingList, Recipe } from '@/types';
import { formatDate } from '@/lib/utils';

export default function ShoppingListsPage() {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [showGenerateForm, setShowGenerateForm] = useState(false);
  const [selectedRecipes, setSelectedRecipes] = useState<number[]>([]);
  const [listName, setListName] = useState('');
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetchLists();
    fetchRecipes();
  }, []);

  const fetchLists = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/shopping-lists');
      const data = await response.json();
      setLists(data.data || []);
    } catch (error) {
      console.error('Error fetching shopping lists:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipes = async () => {
    try {
      const response = await fetch('/api/recipes');
      const data = await response.json();
      setRecipes(data.data || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    }
  };

  const handleGenerateList = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!listName.trim() || selectedRecipes.length === 0) {
      alert('Please enter a list name and select at least one recipe');
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch('/api/shopping-lists/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: listName,
          recipe_ids: selectedRecipes,
        }),
      });

      if (response.ok) {
        await fetchLists();
        setShowGenerateForm(false);
        setListName('');
        setSelectedRecipes([]);
      } else {
        alert('Failed to generate shopping list');
      }
    } catch (error) {
      console.error('Error generating shopping list:', error);
      alert('Failed to generate shopping list');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this shopping list?')) return;

    try {
      const response = await fetch(`/api/shopping-lists?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchLists();
      } else {
        alert('Failed to delete shopping list');
      }
    } catch (error) {
      console.error('Error deleting shopping list:', error);
      alert('Failed to delete shopping list');
    }
  };

  const toggleRecipe = (recipeId: number) => {
    setSelectedRecipes(prev =>
      prev.includes(recipeId)
        ? prev.filter(id => id !== recipeId)
        : [...prev, recipeId]
    );
  };

  const getListProgress = (list: ShoppingList) => {
    if (!list.items || list.items.length === 0) return 0;
    const checked = list.items.filter(item => item.checked).length;
    return Math.round((checked / list.items.length) * 100);
  };

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Shopping Lists</h1>
          <p className="text-muted-foreground mt-1">
            Generate and manage your shopping lists
          </p>
        </div>
        <button
          onClick={() => setShowGenerateForm(!showGenerateForm)}
          className="btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Generate from Recipes
        </button>
      </div>

      {/* Generate Form */}
      {showGenerateForm && (
        <div className="card mb-6">
          <div className="card-header">
            <h2 className="card-title">Generate Shopping List</h2>
            <p className="card-description">
              Select recipes to automatically create a shopping list
            </p>
          </div>
          <div className="card-content">
            <form onSubmit={handleGenerateList} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  List Name
                </label>
                <input
                  type="text"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  placeholder="e.g., Weekly Shopping"
                  className="input w-full"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Select Recipes ({selectedRecipes.length} selected)
                </label>
                <div className="border rounded-lg max-h-64 overflow-y-auto">
                  {recipes.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      No recipes available
                    </div>
                  ) : (
                    <div className="divide-y">
                      {recipes.map(recipe => (
                        <label
                          key={recipe.id}
                          className="flex items-center gap-3 p-3 hover:bg-accent cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={selectedRecipes.includes(recipe.id)}
                            onChange={() => toggleRecipe(recipe.id)}
                            className="h-4 w-4"
                          />
                          <div className="flex-1">
                            <div className="font-medium">{recipe.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {recipe.servings} servings
                            </div>
                          </div>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={generating}
                  className="btn-primary"
                >
                  {generating ? 'Generating...' : 'Generate List'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowGenerateForm(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Shopping Lists */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading shopping lists...</p>
        </div>
      ) : lists.length === 0 ? (
        <div className="text-center py-12">
          <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">No shopping lists yet</p>
          <button onClick={() => setShowGenerateForm(true)} className="btn-primary">
            Generate Your First List
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lists.map(list => {
            const progress = getListProgress(list);
            const itemCount = list.items?.length || 0;
            const checkedCount = list.items?.filter(item => item.checked).length || 0;

            return (
              <div key={list.id} className="card hover:shadow-lg transition-shadow">
                <div className="card-header">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="card-title text-lg">{list.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(list.created_at)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(list.id)}
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="card-content">
                  {/* Progress Bar */}
                  {itemCount > 0 && (
                    <div className="mb-4">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-muted-foreground">
                          {checkedCount} of {itemCount} items
                        </span>
                        <span className="font-medium">{progress}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Status Badge */}
                  <div className="flex items-center gap-2 mb-4">
                    {list.completed ? (
                      <span className="badge badge-default">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Completed
                      </span>
                    ) : (
                      <span className="badge badge-outline">
                        <Circle className="h-3 w-3 mr-1" />
                        In Progress
                      </span>
                    )}
                  </div>

                  {/* Items Preview */}
                  {itemCount > 0 && (
                    <div className="text-sm text-muted-foreground mb-4">
                      {list.items?.slice(0, 3).map(item => (
                        <div key={item.id} className="flex items-center gap-2">
                          {item.checked ? (
                            <CheckCircle2 className="h-3 w-3 text-primary" />
                          ) : (
                            <Circle className="h-3 w-3" />
                          )}
                          <span className={item.checked ? 'line-through' : ''}>
                            {item.ingredient?.name}
                          </span>
                        </div>
                      ))}
                      {itemCount > 3 && (
                        <div className="text-xs mt-1">
                          +{itemCount - 3} more items
                        </div>
                      )}
                    </div>
                  )}

                  <Link
                    href={`/shopping-lists/${list.id}`}
                    className="btn-outline w-full"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Made with Bob
