import Link from 'next/link';
import { ChefHat, Package, ShoppingCart, Plus } from 'lucide-react';

export default function Home() {
  return (
    <div className="container py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Welcome to Recipe Manager
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Organize your recipes, track your ingredient inventory, and generate smart shopping lists automatically.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Link href="/recipes" className="card hover:shadow-lg transition-shadow">
          <div className="card-header">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ChefHat className="h-6 w-6 text-primary" />
            </div>
            <h2 className="card-title text-xl">Recipes</h2>
            <p className="card-description">
              Browse, create, and manage your recipe collection with categories and tags.
            </p>
          </div>
          <div className="card-content">
            <div className="btn-primary w-full">
              View Recipes
            </div>
          </div>
        </Link>

        <Link href="/inventory" className="card hover:shadow-lg transition-shadow">
          <div className="card-header">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Package className="h-6 w-6 text-primary" />
            </div>
            <h2 className="card-title text-xl">Inventory</h2>
            <p className="card-description">
              Keep track of what ingredients you have in stock and their quantities.
            </p>
          </div>
          <div className="card-content">
            <div className="btn-primary w-full">
              Manage Inventory
            </div>
          </div>
        </Link>

        <Link href="/shopping-lists" className="card hover:shadow-lg transition-shadow">
          <div className="card-header">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <ShoppingCart className="h-6 w-6 text-primary" />
            </div>
            <h2 className="card-title text-xl">Shopping Lists</h2>
            <p className="card-description">
              Generate shopping lists from recipes and check off items as you shop.
            </p>
          </div>
          <div className="card-content">
            <div className="btn-primary w-full">
              View Lists
            </div>
          </div>
        </Link>
      </div>

      <div className="card bg-primary/5 border-primary/20">
        <div className="card-header">
          <h2 className="card-title">Quick Start</h2>
          <p className="card-description">Get started with Recipe Manager in 3 easy steps</p>
        </div>
        <div className="card-content">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                1
              </div>
              <h3 className="font-semibold mb-2">Add Recipes</h3>
              <p className="text-sm text-muted-foreground">
                Create or import your favorite recipes with ingredients and instructions.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                2
              </div>
              <h3 className="font-semibold mb-2">Track Inventory</h3>
              <p className="text-sm text-muted-foreground">
                Update your ingredient inventory to know what you have on hand.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                3
              </div>
              <h3 className="font-semibold mb-2">Generate Lists</h3>
              <p className="text-sm text-muted-foreground">
                Select recipes and automatically create shopping lists for missing ingredients.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-12 text-center">
        <Link href="/recipes/new" className="btn-primary inline-flex items-center space-x-2">
          <Plus className="h-4 w-4" />
          <span>Create Your First Recipe</span>
        </Link>
      </div>
    </div>
  );
}

// Made with Bob
