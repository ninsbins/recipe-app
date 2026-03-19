# Recipe Management System - Design Overview

## System Architecture

```mermaid
graph TB
    subgraph "Frontend - Next.js App"
        UI[User Interface]
        Pages[Pages/Routes]
        Components[React Components]
    end
    
    subgraph "Backend - Next.js API Routes"
        RecipeAPI[Recipe API]
        InventoryAPI[Inventory API]
        ShoppingAPI[Shopping List API]
        IngredientAPI[Ingredient API]
    end
    
    subgraph "Data Layer"
        DB[(SQLite Database)]
        DBLib[better-sqlite3]
    end
    
    UI --> Pages
    Pages --> Components
    Components --> RecipeAPI
    Components --> InventoryAPI
    Components --> ShoppingAPI
    Components --> IngredientAPI
    
    RecipeAPI --> DBLib
    InventoryAPI --> DBLib
    ShoppingAPI --> DBLib
    IngredientAPI --> DBLib
    DBLib --> DB
```

## Database Entity Relationships

```mermaid
erDiagram
    RECIPES ||--o{ RECIPE_INGREDIENTS : contains
    RECIPES ||--o{ RECIPE_CATEGORIES : has
    RECIPES ||--o{ RECIPE_TAGS : has
    
    INGREDIENTS ||--o{ RECIPE_INGREDIENTS : used_in
    INGREDIENTS ||--o| INVENTORY : tracked_in
    INGREDIENTS ||--o{ SHOPPING_LIST_ITEMS : needed_for
    
    CATEGORIES ||--o{ RECIPE_CATEGORIES : categorizes
    TAGS ||--o{ RECIPE_TAGS : labels
    
    SHOPPING_LISTS ||--o{ SHOPPING_LIST_ITEMS : contains
    
    RECIPES {
        int id PK
        string name
        string description
        text instructions
        int prep_time
        int cook_time
        int servings
        string image_url
        datetime created_at
        datetime updated_at
    }
    
    INGREDIENTS {
        int id PK
        string name UK
        string default_unit
        datetime created_at
    }
    
    RECIPE_INGREDIENTS {
        int id PK
        int recipe_id FK
        int ingredient_id FK
        float quantity
        string unit
        string notes
    }
    
    INVENTORY {
        int id PK
        int ingredient_id FK
        float quantity
        string unit
        datetime last_updated
    }
    
    SHOPPING_LISTS {
        int id PK
        string name
        datetime created_at
        boolean completed
    }
    
    SHOPPING_LIST_ITEMS {
        int id PK
        int shopping_list_id FK
        int ingredient_id FK
        float quantity
        string unit
        boolean checked
    }
    
    CATEGORIES {
        int id PK
        string name UK
        datetime created_at
    }
    
    TAGS {
        int id PK
        string name UK
        datetime created_at
    }
    
    RECIPE_CATEGORIES {
        int recipe_id FK
        int category_id FK
    }
    
    RECIPE_TAGS {
        int recipe_id FK
        int tag_id FK
    }
```

## User Flow - Recipe to Shopping List

```mermaid
flowchart TD
    Start([User Opens App]) --> ViewRecipes[Browse Recipes]
    ViewRecipes --> SelectRecipe{Select Recipe?}
    
    SelectRecipe -->|Yes| ViewDetail[View Recipe Details]
    SelectRecipe -->|No| Search[Search/Filter Recipes]
    Search --> ViewRecipes
    
    ViewDetail --> CheckInventory[Check Ingredient Availability]
    CheckInventory --> Decision{Have All Ingredients?}
    
    Decision -->|Yes| Cook[Cook Recipe]
    Decision -->|No| AddToList[Add to Shopping List]
    
    AddToList --> Calculate[Calculate Missing Quantities]
    Calculate --> GenerateList[Generate Shopping List]
    GenerateList --> ReviewList[Review Shopping List]
    
    ReviewList --> Edit{Edit List?}
    Edit -->|Yes| ModifyList[Add/Remove Items]
    ModifyList --> ReviewList
    Edit -->|No| Shop[Go Shopping]
    
    Shop --> CheckOff[Check Off Items]
    CheckOff --> UpdateInventory[Update Inventory]
    UpdateInventory --> Cook
    
    Cook --> End([Enjoy Meal])
```

## Shopping List Generation Flow

```mermaid
flowchart LR
    A[Select Recipes] --> B[Get Recipe Ingredients]
    B --> C[Scale by Servings]
    C --> D[Aggregate Quantities]
    D --> E[Check Inventory]
    E --> F{Enough in Stock?}
    F -->|No| G[Calculate Deficit]
    F -->|Yes| H[Skip Item]
    G --> I[Add to Shopping List]
    H --> J{More Items?}
    I --> J
    J -->|Yes| E
    J -->|No| K[Shopping List Ready]
```

## Component Hierarchy

```mermaid
graph TD
    App[App Layout] --> Nav[Navigation]
    App --> Home[Home Page]
    App --> RecipesPage[Recipes Page]
    App --> InventoryPage[Inventory Page]
    App --> ShoppingPage[Shopping Lists Page]
    
    RecipesPage --> RecipeList[Recipe List]
    RecipeList --> RecipeCard[Recipe Card]
    RecipesPage --> RecipeSearch[Search Component]
    RecipesPage --> RecipeFilters[Filter Component]
    
    RecipeCard --> RecipeDetail[Recipe Detail Page]
    RecipeDetail --> IngredientList[Ingredient List]
    RecipeDetail --> ScalingControl[Serving Scaler]
    RecipeDetail --> AddToShoppingBtn[Add to Shopping Button]
    
    InventoryPage --> InventoryList[Inventory List]
    InventoryList --> InventoryItem[Inventory Item]
    InventoryItem --> QuantityControl[Quantity Control]
    
    ShoppingPage --> ShoppingListCard[Shopping List Card]
    ShoppingListCard --> ShoppingListDetail[List Detail Page]
    ShoppingListDetail --> ShoppingItem[Shopping Item]
    ShoppingItem --> Checkbox[Check/Uncheck]
```

## Key Features Implementation

### 1. Recipe Scaling Algorithm

```typescript
function scaleRecipe(recipe: Recipe, newServings: number): Recipe {
  const scaleFactor = newServings / recipe.servings;
  
  return {
    ...recipe,
    servings: newServings,
    ingredients: recipe.ingredients.map(ing => ({
      ...ing,
      quantity: ing.quantity * scaleFactor
    }))
  };
}
```

### 2. Unit Conversion System

```mermaid
graph LR
    A[Input: 2 cups] --> B[Convert to Base Unit]
    B --> C[473.18 ml]
    C --> D[Convert to Target Unit]
    D --> E[Output: 0.47 L]
```

### 3. Inventory Check Logic

```typescript
function checkInventory(recipeIngredients: Ingredient[]): InventoryStatus {
  return recipeIngredients.map(ingredient => {
    const inStock = getInventoryItem(ingredient.id);
    const needed = convertToSameUnit(ingredient.quantity, ingredient.unit);
    const available = convertToSameUnit(inStock.quantity, inStock.unit);
    
    return {
      ingredient,
      available,
      needed,
      sufficient: available >= needed,
      deficit: Math.max(0, needed - available)
    };
  });
}
```

## API Response Examples

### Recipe Detail Response
```json
{
  "id": 1,
  "name": "Spaghetti Carbonara",
  "description": "Classic Italian pasta dish",
  "instructions": "1. Boil pasta...",
  "prep_time": 10,
  "cook_time": 20,
  "servings": 4,
  "categories": ["Dinner", "Italian"],
  "tags": ["Quick", "Comfort Food"],
  "ingredients": [
    {
      "id": 1,
      "name": "Spaghetti",
      "quantity": 400,
      "unit": "g",
      "notes": ""
    },
    {
      "id": 2,
      "name": "Eggs",
      "quantity": 4,
      "unit": "piece",
      "notes": ""
    }
  ]
}
```

### Shopping List Response
```json
{
  "id": 1,
  "name": "Weekly Shopping",
  "created_at": "2026-03-19T13:00:00Z",
  "completed": false,
  "items": [
    {
      "id": 1,
      "ingredient": {
        "id": 1,
        "name": "Spaghetti"
      },
      "quantity": 800,
      "unit": "g",
      "checked": false
    }
  ]
}
```

## Performance Considerations

1. **Database Indexing**: Add indexes on frequently queried columns
   - `recipes.name` for search
   - `ingredients.name` for search
   - Foreign keys for joins

2. **Caching**: Consider caching frequently accessed data
   - Recipe list
   - Ingredient list
   - Categories and tags

3. **Pagination**: Implement pagination for large lists
   - Recipe list (20 per page)
   - Shopping list history

4. **Optimistic Updates**: Update UI immediately, sync with DB in background

## Security Considerations

1. **Input Validation**: Validate all user inputs
2. **SQL Injection Prevention**: Use parameterized queries
3. **XSS Prevention**: Sanitize user-generated content
4. **File Upload**: Validate image uploads (if implemented)

## Future Enhancements

1. **Meal Planning**: Weekly meal calendar
2. **Nutritional Info**: Calculate calories and macros
3. **Recipe Sharing**: Export/import recipes
4. **Barcode Scanning**: Quick inventory updates
5. **Recipe Ratings**: User ratings and reviews
6. **Cost Tracking**: Track ingredient costs
7. **Substitutions**: Suggest ingredient alternatives
8. **Voice Input**: Add ingredients via voice
9. **Mobile App**: React Native version
10. **Multi-user**: Family sharing features