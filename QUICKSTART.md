# Quick Start Guide

## Getting Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```

### 3. Open Your Browser
Navigate to [http://localhost:3000](http://localhost:3000)

The database will be automatically initialized with sample data on first run!

## What You'll See

### Sample Data Included
- ✅ 3 recipes (Spaghetti Carbonara, Chicken Stir Fry, Chocolate Chip Cookies)
- ✅ 20 common ingredients
- ✅ 6 categories (Breakfast, Lunch, Dinner, Dessert, Snack, Appetizer)
- ✅ 10 tags (Vegetarian, Vegan, Quick, Easy, etc.)
- ✅ Sample inventory items

## Quick Tour

### 1. Browse Recipes
- Click "Recipes" in the navigation
- Use search to find recipes
- Filter by categories and tags
- Click any recipe to view details

### 2. View Recipe Details
- See ingredients and instructions
- Adjust servings (ingredients scale automatically!)
- Edit or delete recipes

### 3. Create a Recipe
- Click "New Recipe" button
- Fill in recipe details
- Add ingredients with quantities
- Select categories and tags
- Save your recipe

### 4. Manage Inventory
- Click "Inventory" in navigation
- Add ingredients you have at home
- Update quantities as you use them
- Search your inventory

### 5. Generate Shopping Lists
- Click "Shopping Lists" in navigation
- Click "Generate from Recipes"
- Select recipes you want to cook
- System automatically calculates what you need
- Check off items as you shop

## Key Features to Try

### Recipe Scaling
1. Open any recipe
2. Use the +/- buttons to adjust servings
3. Watch ingredient quantities update automatically

### Smart Shopping Lists
1. Add some items to your inventory
2. Generate a shopping list from recipes
3. Notice it only includes what you don't have!

### Search & Filter
1. Go to Recipes page
2. Type in the search box
3. Click category/tag badges to filter
4. Try different combinations

## Tips

- **Inventory First**: Add items to your inventory before generating shopping lists for best results
- **Unit Conversion**: The app automatically converts between compatible units (g/kg, ml/l, etc.)
- **Recipe Scaling**: Perfect for adjusting recipes for different group sizes
- **Categories & Tags**: Use them to organize and find recipes quickly

## Troubleshooting

### Port Already in Use
If port 3000 is busy, the app will automatically use the next available port.

### Database Issues
If you encounter database errors, delete `database/recipes.db` and restart. The app will recreate it with sample data.

### Module Not Found
Run `npm install` again to ensure all dependencies are installed.

## Next Steps

1. **Explore Sample Recipes**: Check out the 3 pre-loaded recipes
2. **Add Your Own**: Create your first recipe
3. **Track Inventory**: Add ingredients you have at home
4. **Generate a List**: Try the shopping list feature
5. **Customize**: Add your own categories and tags

## Need Help?

Check out:
- [README.md](README.md) - Full documentation
- [ARCHITECTURE.md](docs/ARCHITECTURE.md) - Technical details
- [PROGRESS.md](PROGRESS.md) - Implementation status

Enjoy managing your recipes! 🍳