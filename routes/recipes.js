const express = require('express');
const router = express.Router();
const { query } = require('../config/db');

// GET all recipes for current user
router.get('/', async (req, res) => {
  try {
    const sql = `
      SELECT r.*, 
             GROUP_CONCAT(DISTINCT CONCAT(i.name, ':', i.quantity) ORDER BY i.order_index) as ingredients_list,
             GROUP_CONCAT(DISTINCT ins.description ORDER BY ins.order_index SEPARATOR '||') as instructions_list
      FROM recipes r
      LEFT JOIN ingredients i ON r.id = i.recipe_id
      LEFT JOIN instructions ins ON r.id = ins.recipe_id
      WHERE r.user_id = ?
      GROUP BY r.id
      ORDER BY r.created_at DESC
    `;
    
    const results = await query(sql, [req.user.id]);
    
    const recipes = results.map(row => {
      const ingredients = row.ingredients_list 
        ? row.ingredients_list.split(',').map(ing => {
            const [name, quantity] = ing.split(':');
            return { name, quantity };
          })
        : [];

      const instructions = row.instructions_list 
        ? row.instructions_list.split('||')
        : [];

      return {
        id: row.id,
        name: row.name,
        description: row.description,
        category: row.category,
        prepTime: row.prep_time,
        servings: row.servings,
        image: row.image_url || '',
        ingredients,
        instructions
      };
    });
    
    res.json(recipes);
  } catch (error) {
    console.error('Error fetching recipes:', error);
    res.status(500).json({ error: 'Failed to fetch recipes' });
  }
});

// GET single recipe by ID (only if belongs to user)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const recipeSql = 'SELECT * FROM recipes WHERE id = ? AND user_id = ?';
    const recipeResult = await query(recipeSql, [id, req.user.id]);
    
    if (recipeResult.length === 0) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    
    const recipe = recipeResult[0];
    
    const ingredientsSql = 'SELECT name, quantity FROM ingredients WHERE recipe_id = ? ORDER BY order_index';
    const ingredientsResult = await query(ingredientsSql, [id]);
    
    const instructionsSql = 'SELECT description FROM instructions WHERE recipe_id = ? ORDER BY order_index';
    const instructionsResult = await query(instructionsSql, [id]);
    
    const response = {
      id: recipe.id,
      name: recipe.name,
      description: recipe.description,
      category: recipe.category,
      prepTime: recipe.prep_time,
      servings: recipe.servings,
      image: recipe.image_url || '',
      ingredients: ingredientsResult.map(ing => ({ 
        name: ing.name, 
        quantity: ing.quantity 
      })),
      instructions: instructionsResult.map(inst => inst.description)
    };
    
    res.json(response);
  } catch (error) {
    console.error('Error fetching recipe:', error);
    res.status(500).json({ error: 'Failed to fetch recipe' });
  }
});

// POST - Add new recipe (with user_id)
router.post('/', async (req, res) => {
  const connection = await require('mysql').createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  
  try {
    const { name, description, category, prepTime, servings, ingredients, instructions, image } = req.body;
    
    // Validate required fields
    if (!name || !prepTime || !servings) {
      return res.status(400).json({ 
        error: 'Missing required fields: name, prepTime, servings' 
      });
    }
    
    await connection.connect();
    await connection.beginTransaction();
    
    try {
      // Insert recipe with user_id
      const recipeSql = 'INSERT INTO recipes (name, description, category, prep_time, servings, image_url, user_id) VALUES (?, ?, ?, ?, ?, ?, ?)';
      const recipeResult = await new Promise((resolve, reject) => {
        connection.query(recipeSql, [
          name, 
          description || '', 
          category || '', 
          prepTime, 
          servings, 
          image || '', 
          req.user.id
        ], (err, result) => {
          if (err) reject(err);
          else resolve(result);
        });
      });
      
      const recipeId = recipeResult.insertId;
      
      // Insert ingredients
      if (ingredients && ingredients.length > 0) {
        for (let i = 0; i < ingredients.length; i++) {
          const ingredient = ingredients[i];
          const ingredientSql = 'INSERT INTO ingredients (recipe_id, name, quantity, order_index) VALUES (?, ?, ?, ?)';
          await new Promise((resolve, reject) => {
            connection.query(ingredientSql, [
              recipeId, 
              ingredient.name, 
              ingredient.quantity || '', 
              i
            ], (err) => {
              if (err) reject(err);
              else resolve();
            });
          });
        }
      }
      
      // Insert instructions
      if (instructions && instructions.length > 0) {
        for (let i = 0; i < instructions.length; i++) {
          const instructionSql = 'INSERT INTO instructions (recipe_id, step_number, description, order_index) VALUES (?, ?, ?, ?)';
          await new Promise((resolve, reject) => {
            connection.query(instructionSql, [
              recipeId, 
              i + 1, 
              instructions[i], 
              i
            ], (err) => {
              if (err) reject(err);
              else resolve();
            });
          });
        }
      }
      
      await connection.commit();
      
      // Return the created recipe
      const newRecipe = {
        id: recipeId,
        name,
        description: description || '',
        category: category || '',
        prepTime,
        servings,
        image: image || '',
        ingredients: ingredients || [],
        instructions: instructions || []
      };
      
      res.status(201).json(newRecipe);
      
    } catch (error) {
      await connection.rollback();
      throw error;
    }
  } catch (error) {
    console.error('Error adding recipe:', error);
    res.status(500).json({ error: 'Failed to add recipe' });
  } finally {
    if (connection) {
      connection.end();
    }
  }
});

// DELETE recipe (only if belongs to user)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if recipe exists and belongs to user
    const checkSql = 'SELECT id FROM recipes WHERE id = ? AND user_id = ?';
    const checkResult = await query(checkSql, [id, req.user.id]);
    
    if (checkResult.length === 0) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    
    // Delete recipe (cascade will delete ingredients and instructions)
    const deleteSql = 'DELETE FROM recipes WHERE id = ? AND user_id = ?';
    await query(deleteSql, [id, req.user.id]);
    
    res.json({ 
      success: true, 
      message: 'Recipe deleted successfully' 
    });
    
  } catch (error) {
    console.error('Error deleting recipe:', error);
    res.status(500).json({ error: 'Failed to delete recipe' });
  }
});

module.exports = router;