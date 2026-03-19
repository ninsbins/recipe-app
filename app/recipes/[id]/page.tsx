'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, Users, Edit, Trash2, Plus, Minus } from 'lucide-react';
import type { Recipe } from '@/types';
import { formatDuration, calculateTotalTime } from '@/lib/utils';

export default function RecipeDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [servings, setServings] = useState(4);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchRecipe();
  }, [params.id]);

  const fetchRecipe = async () => {
    try {
      const response = await fetch(`/api/recipes/${params.id}`);
      const data = await response.json();
      if (data.data) {
        setRecipe(data.data);
        setServings(data.data.servings);
      }
    } catch (error) {
      console.error('Error fetching recipe:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this recipe?')) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/recipes/${params.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/recipes');
      } else {
        alert('Failed to delete recipe');
      }
    } catch (error) {
      console.error('Error deleting recipe:', error);
      alert('Failed to delete recipe');
    } finally {
      setDeleting(false);
    }
  };

  const scaleQuantity = (originalQuantity: number, originalServings: number) => {
    const scaleFactor = servings / originalServings;
    const scaled = originalQuantity * scaleFactor;
    return Math.round(scaled * 100) / 100;
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading recipe...</p>
        </div>
      </div>
    );
  }

  if (!recipe) {
    return (
      <div className="container py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">Recipe not found</p>
          <Link href="/recipes" className="btn-primary">
            Back to Recipes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-6">
        <Link href="/recipes" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to Recipes
        </Link>

        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{recipe.name}</h1>
            {recipe.description && (
              <p className="text-muted-foreground text-lg">{recipe.description}</p>
            )}
          </div>

          <div className="flex gap-2">
            <Link href={`/recipes/${recipe.id}/edit`} className="btn-outline">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="btn-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>

        {/* Meta Info */}
        <div className="flex items-center gap-6 mt-4">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-5 w-5" />
            <div>
              <div className="text-sm">Total Time</div>
              <div className="font-medium text-foreground">
                {formatDuration(calculateTotalTime(recipe.prep_time, recipe.cook_time))}
              </div>
            </div>
          </div>

          {recipe.prep_time && (
            <div className="text-muted-foreground">
              <div className="text-sm">Prep</div>
              <div className="font-medium text-foreground">
                {formatDuration(recipe.prep_time)}
              </div>
            </div>
          )}

          {recipe.cook_time && (
            <div className="text-muted-foreground">
              <div className="text-sm">Cook</div>
              <div className="font-medium text-foreground">
                {formatDuration(recipe.cook_time)}
              </div>
            </div>
          )}
        </div>

        {/* Categories and Tags */}
        <div className="flex flex-wrap gap-2 mt-4">
          {recipe.categories?.map(category => (
            <span key={category.id} className="badge badge-default">
              {category.name}
            </span>
          ))}
          {recipe.tags?.map(tag => (
            <span key={tag.id} className="badge badge-outline">
              {tag.name}
            </span>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Ingredients */}
        <div className="lg:col-span-1">
          <div className="card sticky top-20">
            <div className="card-header">
              <h2 className="card-title">Ingredients</h2>

              {/* Servings Adjuster */}
              <div className="flex items-center gap-3 mt-4">
                <span className="text-sm font-medium">Servings:</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setServings(Math.max(1, servings - 1))}
                    className="btn-outline p-1 h-8 w-8"
                    disabled={servings <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-bold text-lg w-12 text-center">{servings}</span>
                  <button
                    onClick={() => setServings(servings + 1)}
                    className="btn-outline p-1 h-8 w-8"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="card-content">
              {recipe.ingredients && recipe.ingredients.length > 0 ? (
                <ul className="space-y-2">
                  {recipe.ingredients.map(ing => (
                    <li key={ing.id} className="flex justify-between items-start">
                      <span className="flex-1">{ing.ingredient?.name}</span>
                      <span className="font-medium ml-2">
                        {scaleQuantity(ing.quantity, recipe.servings)} {ing.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground text-sm">No ingredients listed</p>
              )}
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Instructions</h2>
            </div>
            <div className="card-content">
              <div className="prose max-w-none">
                {recipe.instructions.split('\n').map((line, index) => (
                  <p key={index} className="mb-3">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Add to Shopping List */}
          <div className="card mt-6">
            <div className="card-header">
              <h2 className="card-title">Shopping List</h2>
              <p className="card-description">
                Add this recipe to a shopping list to check what ingredients you need
              </p>
            </div>
            <div className="card-content">
              <Link href="/shopping-lists" className="btn-primary">
                Generate Shopping List
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Made with Bob
