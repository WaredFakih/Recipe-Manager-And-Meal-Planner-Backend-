const express = require('express');
const router = express.Router();
const { query } = require('../config/db');

// GET all meal plans for current user
router.get('/', async (req, res) => {
  try {
    const sql = `
      SELECT mp.*, r.name as recipe_name, r.description, r.category, 
             r.prep_time, r.servings, r.image_url
      FROM meal_plans mp
      LEFT JOIN recipes r ON mp.recipe_id = r.id
      WHERE mp.user_id = ?
      ORDER BY mp.created_at DESC
    `;
    
    const results = await query(sql, [req.user.id]);
    
    // Convert to the format your frontend expects
    const mealPlan = {};
    results.forEach(row => {
      if (row.plan_key && row.recipe_id) {
        mealPlan[row.plan_key] = {
          id: row.recipe_id,
          name: row.recipe_name,
          description: row.description,
          category: row.category,
          prepTime: row.prep_time,
          servings: row.servings,
          image: row.image_url || ''
        };
      }
    });
    
    res.json(mealPlan);
  } catch (error) {
    console.error('Error fetching meal plans:', error);
    res.status(500).json({ error: 'Failed to fetch meal plans' });
  }
});

// POST - Add to meal plan (with user_id)
router.post('/', async (req, res) => {
  try {
    const { day, recipe } = req.body;
    
    if (!day || !recipe || !recipe.id) {
      return res.status(400).json({ 
        error: 'Missing required fields: day, recipe' 
      });
    }
    
    // Check if recipe exists and belongs to user
    const recipeCheckSql = 'SELECT id FROM recipes WHERE id = ? AND user_id = ?';
    const recipeCheck = await query(recipeCheckSql, [recipe.id, req.user.id]);
    
    if (recipeCheck.length === 0) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    
    // Remove existing meal for this day (if any) and add new one
    const deleteSql = 'DELETE FROM meal_plans WHERE plan_key = ? AND user_id = ?';
    await query(deleteSql, [day, req.user.id]);
    
    const insertSql = 'INSERT INTO meal_plans (plan_key, recipe_id, user_id) VALUES (?, ?, ?)';
    await query(insertSql, [day, recipe.id, req.user.id]);
    
    res.status(201).json({
      success: true,
      message: 'Added to meal plan',
      mealPlan: {
        [day]: recipe
      }
    });
    
  } catch (error) {
    console.error('Error adding to meal plan:', error);
    res.status(500).json({ error: 'Failed to add to meal plan' });
  }
});

// DELETE - Remove from meal plan (only if belongs to user)
router.delete('/:key', async (req, res) => {
  try {
    const { key } = req.params;
    
    const deleteSql = 'DELETE FROM meal_plans WHERE plan_key = ? AND user_id = ?';
    const result = await query(deleteSql, [key, req.user.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Meal plan entry not found' });
    }
    
    res.json({
      success: true,
      message: 'Removed from meal plan'
    });
    
  } catch (error) {
    console.error('Error removing from meal plan:', error);
    res.status(500).json({ error: 'Failed to remove from meal plan' });
  }
});

// DELETE - Clear all meal plans for user
router.delete('/', async (req, res) => {
  try {
    const deleteSql = 'DELETE FROM meal_plans WHERE user_id = ?';
    await query(deleteSql, [req.user.id]);
    
    res.json({
      success: true,
      message: 'All meal plans cleared'
    });
    
  } catch (error) {
    console.error('Error clearing meal plans:', error);
    res.status(500).json({ error: 'Failed to clear meal plans' });
  }
});

module.exports = router;