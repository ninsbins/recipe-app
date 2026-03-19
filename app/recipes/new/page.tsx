'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import type { Ingredient, Category, Tag } from '@/types';
import { getAllUnits } from '@/lib/units';

interface RecipeIngredientInput {
  ingredient_id: number;
  quantity: number;
  unit: string;
  notes: string;
}

export default function NewRecipePage() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    instructions: '',
    prep_time: 0,
    cook_time: 0,
    servings: 4,
    selectedCategories: [] as number[],
    selectedTags: [] as number[],
    recipeIngredients: [] as RecipeIngredientInput[],
  });

  useEffect(() => {
    fetchIngredients();
    fetchCategories();
    fetchTags();
  }, []);

  const fetchIngredients = async () => {
    try {
      const response = await fetch('/api/ingredients');
      const data = await response.json();
      setIngredients(data.data || []);
    } catch (error) {
      console.error('Error fetching ingredients:', error);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories');
      const data = await response.json();
      setCategories(data.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchTags = async () => {
    try {
      const response = await fetch('/api/tags');
      const data = await response.json();
      setTags(data.data || []);
    } catch (error) {
      console.error('Error fetching tags:', error);
    }
  };

  const addIngredient = () => {
    setFormData({
      ...formData,
      recipeIngredients: [
        ...formData.recipeIngredients,
        { ingredient_id: 0, quantity: 0, unit: 'g', notes: '' },
      ],
    });
  };

  const removeIngredient = (index: number) => {
    setFormData({
      ...formData,
      recipeIngredients: formData.recipeIngredients.filter((_, i) => i !== index),
    });
  };

  const updateIngredient = (index: number, field: keyof RecipeIngredientInput, value: any) => {
    const updated = [...formData.recipeIngredients];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, recipeIngredients: updated });
  };

  const toggleCategory = (categoryId: number) => {
    setFormData({
      ...formData,
      selectedCategories: formData.selectedCategories.includes(categoryId)
        ? formData.selectedCategories.filter(id => id !== categoryId)
        : [...formData.selectedCategories, categoryId],
    });
  };

  const toggleTag = (tagId: number) => {
    setFormData({
      ...formData,
      selectedTags: formData.selectedTags.includes(tagId)
        ? formData.selectedTags.filter(id => id !== tagId)
        : [...formData.selectedTags, tagId],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.instructions.trim()) {
      alert('Please fill in recipe name and instructions');
      return;
    }

    if (formData.recipeIngredients.length === 0) {
      alert('Please add at least one ingredient');
      return;
    }

    // Validate ingredients
    for (const ing of formData.recipeIngredients) {
      if (!ing.ingredient_id || ing.quantity <= 0) {
        alert('Please complete all ingredient fields');
        return;
      }
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          instructions: formData.instructions,
          prep_time: formData.prep_time || null,
          cook_time: formData.cook_time || null,
          servings: formData.servings,
          categories: formData.selectedCategories.map(id => ({ id })),
          tags: formData.selectedTags.map(id => ({ id })),
          ingredients: formData.recipeIngredients,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        router.push(`/recipes/${data.data.id}`);
      } else {
        alert('Failed to create recipe');
      }
    } catch (error) {
      console.error('Error creating recipe:', error);
      alert('Failed to create recipe');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-8 max-w-4xl">
      <Link
        href="/recipes"
        className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Recipes
      </Link>

      <h1 className="text-3xl font-bold mb-8">Create New Recipe</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Basic Information</h2>
          </div>
          <div className="card-content space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Recipe Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input w-full"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="textarea w-full"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Prep Time (min)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.prep_time}
                  onChange={(e) => setFormData({ ...formData, prep_time: parseInt(e.target.value) || 0 })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Cook Time (min)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.cook_time}
                  onChange={(e) => setFormData({ ...formData, cook_time: parseInt(e.target.value) || 0 })}
                  className="input w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Servings
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.servings}
                  onChange={(e) => setFormData({ ...formData, servings: parseInt(e.target.value) || 1 })}
                  className="input w-full"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Categories and Tags */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Categories & Tags</h2>
          </div>
          <div className="card-content space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Categories</label>
              <div className="flex flex-wrap gap-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className={`badge ${
                      formData.selectedCategories.includes(category.id)
                        ? 'badge-default'
                        : 'badge-outline'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Tags</label>
              <div className="flex flex-wrap gap-2">
                {tags.map(tag => (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.id)}
                    className={`badge ${
                      formData.selectedTags.includes(tag.id)
                        ? 'badge-default'
                        : 'badge-outline'
                    }`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ingredients */}
        <div className="card">
          <div className="card-header">
            <div className="flex items-center justify-between">
              <h2 className="card-title">Ingredients *</h2>
              <button
                type="button"
                onClick={addIngredient}
                className="btn-outline btn-sm"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Ingredient
              </button>
            </div>
          </div>
          <div className="card-content">
            {formData.recipeIngredients.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                No ingredients added yet
              </p>
            ) : (
              <div className="space-y-3">
                {formData.recipeIngredients.map((ing, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <select
                      value={ing.ingredient_id}
                      onChange={(e) => updateIngredient(index, 'ingredient_id', parseInt(e.target.value))}
                      className="select flex-1"
                      required
                    >
                      <option value={0}>Select ingredient</option>
                      {ingredients.map(ingredient => (
                        <option key={ingredient.id} value={ingredient.id}>
                          {ingredient.name}
                        </option>
                      ))}
                    </select>

                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={ing.quantity}
                      onChange={(e) => updateIngredient(index, 'quantity', parseFloat(e.target.value) || 0)}
                      className="input w-24"
                      placeholder="Qty"
                      required
                    />

                    <select
                      value={ing.unit}
                      onChange={(e) => updateIngredient(index, 'unit', e.target.value)}
                      className="select w-24"
                    >
                      {getAllUnits().map(unit => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={ing.notes}
                      onChange={(e) => updateIngredient(index, 'notes', e.target.value)}
                      className="input w-32"
                      placeholder="Notes"
                    />

                    <button
                      type="button"
                      onClick={() => removeIngredient(index)}
                      className="btn-ghost p-2"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Instructions *</h2>
          </div>
          <div className="card-content">
            <textarea
              value={formData.instructions}
              onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
              className="textarea w-full"
              rows={10}
              placeholder="Enter cooking instructions, one step per line..."
              required
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
          >
            {submitting ? 'Creating...' : 'Create Recipe'}
          </button>
          <Link href="/recipes" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

// Made with Bob
