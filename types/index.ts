// Core Types
export interface Recipe {
  id: number;
  name: string;
  description: string | null;
  instructions: string;
  prep_time: number | null;
  cook_time: number | null;
  servings: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  categories?: Category[];
  tags?: Tag[];
  ingredients?: RecipeIngredient[];
}

export interface Ingredient {
  id: number;
  name: string;
  default_unit: string | null;
  created_at: string;
}

export interface RecipeIngredient {
  id: number;
  recipe_id: number;
  ingredient_id: number;
  ingredient?: Ingredient;
  quantity: number;
  unit: string;
  notes: string | null;
}

export interface InventoryItem {
  id: number;
  ingredient_id: number;
  ingredient?: Ingredient;
  quantity: number;
  unit: string;
  last_updated: string;
}

export interface ShoppingList {
  id: number;
  name: string;
  created_at: string;
  completed: boolean;
  items?: ShoppingListItem[];
}

export interface ShoppingListItem {
  id: number;
  shopping_list_id: number;
  ingredient_id: number;
  ingredient?: Ingredient;
  quantity: number;
  unit: string;
  checked: boolean;
}

export interface Category {
  id: number;
  name: string;
  created_at: string;
}

export interface Tag {
  id: number;
  name: string;
  created_at: string;
}

// Form Types
export interface RecipeFormData {
  name: string;
  description: string;
  instructions: string;
  prep_time: number;
  cook_time: number;
  servings: number;
  categories: number[];
  tags: number[];
  ingredients: {
    ingredient_id: number;
    quantity: number;
    unit: string;
    notes: string;
  }[];
}

export interface InventoryFormData {
  ingredient_id: number;
  quantity: number;
  unit: string;
}

// Unit Types
export type UnitType = 'weight' | 'volume' | 'count';

export interface ConversionFactor {
  [unit: string]: number;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

// Search and Filter Types
export interface RecipeFilters {
  search?: string;
  categories?: number[];
  tags?: number[];
  sortBy?: 'name' | 'created_at' | 'prep_time' | 'cook_time';
  sortOrder?: 'asc' | 'desc';
}

// Made with Bob
