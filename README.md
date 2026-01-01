# Recipe Manager & Meal Planner Backend

A Node.js/Express backend with MySQL database and JWT authentication for the Recipe Manager & Meal Planner application.

## Features

- 🍳 **Recipe Management** - CRUD operations for recipes with ingredients and instructions
- 📅 **Meal Planning** - Weekly meal planning with breakfast, lunch, and dinner slots
- 🛒 **Shopping Lists** - Auto-generated shopping lists from meal plans
- 🔐 **JWT Authentication** - Secure user registration and login
- 🗄️ **MySQL Database** - Relational database with proper schema
- 🔄 **RESTful API** - Clean API endpoints

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL with phpMyAdmin
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **CORS**: Enabled for frontend communication

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile

### Recipes
- `GET /api/recipes` - Get all recipes (user-specific)
- `GET /api/recipes/:id` - Get single recipe
- `POST /api/recipes` - Create new recipe
- `DELETE /api/recipes/:id` - Delete recipe

### Meal Plans
- `GET /api/meal-plans` - Get meal plan
- `POST /api/meal-plans` - Add to meal plan
- `DELETE /api/meal-plans/:key` - Remove from meal plan
- `DELETE /api/meal-plans` - Clear all meal plans

### Shopping List
- `GET /api/shopping-list` - Get shopping list
- `POST /api/shopping-list/generate` - Generate from meal plan
- `PUT /api/shopping-list/items/:id/toggle` - Toggle purchased status
- `DELETE /api/shopping-list/items/purchased` - Clear purchased items

## Database Schema

```sql
-- Users table
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Recipes table
CREATE TABLE recipes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  category VARCHAR(50),
  prep_time INT,
  servings INT,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Ingredients table
CREATE TABLE ingredients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recipe_id INT,
  name VARCHAR(255) NOT NULL,
  quantity VARCHAR(100),
  order_index INT DEFAULT 0,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

-- Instructions table
CREATE TABLE instructions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  recipe_id INT,
  step_number INT,
  description TEXT NOT NULL,
  order_index INT DEFAULT 0,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
);

-- Meal plans table
CREATE TABLE meal_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  plan_key VARCHAR(100) UNIQUE,
  recipe_id INT,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (recipe_id) REFERENCES recipes(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Shopping list table
CREATE TABLE shopping_list (
  id INT AUTO_INCREMENT PRIMARY KEY,
  ingredient_name VARCHAR(255) NOT NULL,
  quantity VARCHAR(100),
  recipe_name VARCHAR(255),
  is_checked BOOLEAN DEFAULT FALSE,
  user_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);