const express = require('express');
const router = express.Router();
const { query } = require('../config/db');

// GET shopping list for current user
router.get('/', async (req, res) => {
  try {
    const sql = 'SELECT * FROM shopping_list WHERE user_id = ? ORDER BY created_at DESC';
    const results = await query(sql, [req.user.id]);
    
    const shoppingList = results.map(row => ({
      id: row.id,
      name: row.ingredient_name,
      quantity: row.quantity,
      recipe: row.recipe_name,
      is_checked: row.is_checked
    }));
    
    res.json(shoppingList);
  } catch (error) {
    console.error('Error fetching shopping list:', error);
    res.status(500).json({ error: 'Failed to fetch shopping list' });
  }
});

// POST - Generate shopping list from meal plan (for current user)
router.post('/generate', async (req, res) => {
  try {
    // Get all meal plans with their recipes for this user
    const mealPlanSql = `
      SELECT mp.plan_key, r.id as recipe_id, r.name as recipe_name
      FROM meal_plans mp
      JOIN recipes r ON mp.recipe_id = r.id
      WHERE mp.user_id = ?
    `;
    
    const mealPlans = await query(mealPlanSql, [req.user.id]);
    
    if (mealPlans.length === 0) {
      return res.status(400).json({ error: 'No meals in meal plan' });
    }
    
    // Get all ingredients from recipes in meal plan
    const recipeIds = mealPlans.map(mp => mp.recipe_id);
    const placeholders = recipeIds.map(() => '?').join(',');
    
    const ingredientsSql = `
      SELECT i.name, i.quantity, r.name as recipe_name
      FROM ingredients i
      JOIN recipes r ON i.recipe_id = r.id
      WHERE i.recipe_id IN (${placeholders})
    `;
    
    const ingredients = await query(ingredientsSql, recipeIds);
    
    // Clear existing shopping list for this user
    await query('DELETE FROM shopping_list WHERE user_id = ?', [req.user.id]);
    
    // Insert aggregated ingredients with user_id
    const ingredientMap = new Map();
    
    ingredients.forEach(ing => {
      const key = ing.name.toLowerCase();
      if (ingredientMap.has(key)) {
        const existing = ingredientMap.get(key);
        existing.quantity = existing.quantity ? `${existing.quantity} + ${ing.quantity}` : ing.quantity;
        existing.recipe_name += `, ${ing.recipe_name}`;
      } else {
        ingredientMap.set(key, {
          ingredient_name: ing.name,
          quantity: ing.quantity,
          recipe_name: ing.recipe_name
        });
      }
    });
    
    // Insert into shopping_list with user_id
    for (const item of ingredientMap.values()) {
      const insertSql = 'INSERT INTO shopping_list (ingredient_name, quantity, recipe_name, user_id) VALUES (?, ?, ?, ?)';
      await query(insertSql, [item.ingredient_name, item.quantity, item.recipe_name, req.user.id]);
    }
    
    // Get the newly created shopping list
    const newShoppingListSql = 'SELECT * FROM shopping_list WHERE user_id = ? ORDER BY created_at DESC';
    const newShoppingList = await query(newShoppingListSql, [req.user.id]);
    
    const formattedList = newShoppingList.map(row => ({
      id: row.id,
      name: row.ingredient_name,
      quantity: row.quantity,
      recipe: row.recipe_name,
      is_checked: row.is_checked
    }));
    
    res.status(201).json(formattedList);
    
  } catch (error) {
    console.error('Error generating shopping list:', error);
    res.status(500).json({ error: 'Failed to generate shopping list' });
  }
});

// PUT - Toggle purchased status (only if belongs to user)
router.put('/items/:id/toggle', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Get current status
    const checkSql = 'SELECT is_checked FROM shopping_list WHERE id = ? AND user_id = ?';
    const result = await query(checkSql, [id, req.user.id]);
    
    if (result.length === 0) {
      return res.status(404).json({ error: 'Shopping list item not found' });
    }
    
    const newStatus = !result[0].is_checked;
    
    // Update status
    const updateSql = 'UPDATE shopping_list SET is_checked = ? WHERE id = ? AND user_id = ?';
    await query(updateSql, [newStatus, id, req.user.id]);
    
    res.json({
      success: true,
      is_checked: newStatus
    });
    
  } catch (error) {
    console.error('Error toggling purchased status:', error);
    res.status(500).json({ error: 'Failed to update item' });
  }
});

// DELETE - Clear purchased items (only for user)
router.delete('/items/purchased', async (req, res) => {
  try {
    const deleteSql = 'DELETE FROM shopping_list WHERE is_checked = true AND user_id = ?';
    const result = await query(deleteSql, [req.user.id]);
    
    res.json({
      success: true,
      message: `Cleared ${result.affectedRows} purchased items`
    });
    
  } catch (error) {
    console.error('Error clearing purchased items:', error);
    res.status(500).json({ error: 'Failed to clear purchased items' });
  }
});

module.exports = router;