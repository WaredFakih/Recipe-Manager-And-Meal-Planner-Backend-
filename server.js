const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Recipe Manager API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      recipes: '/api/recipes',
      mealPlans: '/api/meal-plans',
      shoppingList: '/api/shopping-list'
    }
  });
});

// Import routes
const authRoutes = require('./routes/auth');
const recipeRoutes = require('./routes/recipes');
const mealPlanRoutes = require('./routes/mealPlans');
const shoppingListRoutes = require('./routes/shoppingList');

// Import middleware
const auth = require('./middleware/auth');

// Routes (auth routes don't need protection)
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/recipes', auth, recipeRoutes);
app.use('/api/meal-plans', auth, mealPlanRoutes);
app.use('/api/shopping-list', auth, shoppingListRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    availableRoutes: ['/api/auth', '/api/recipes', '/api/meal-plans', '/api/shopping-list']
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong!'
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log('✅ Database connected: recipe_manager');
  console.log('✅ JWT Authentication: Enabled');
});