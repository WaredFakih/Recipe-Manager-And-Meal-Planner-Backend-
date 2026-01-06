import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { recipeApi, mealPlanApi, shoppingListApi } from '../api/recipeApi';
import { useAuth } from './authContext';

const RecipeContext = createContext();

export const useRecipeContext = () => {
  const context = useContext(RecipeContext);
  if (!context) {
    throw new Error('useRecipeContext must be used within RecipeProvider');
  }
  return context;
};

export const RecipeProvider = ({ children }) => {
  const [state, setState] = useState({
    recipes: [],
    mealPlan: {},
    shoppingList: [],
    loading: true,
    error: null,
    initialized: false
  });

  const { isAuthenticated, token, loading: authLoading } = useAuth();

  // Fetch all data - wrapped in useCallback to prevent infinite re-renders
  const fetchAllData = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setState(prev => ({ 
        ...prev, 
        loading: false,
        error: 'Please login to access your recipes'
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      // Use Promise.allSettled instead of Promise.all to handle individual failures
      const [recipesResult, mealPlanResult, shoppingListResult] = await Promise.allSettled([
        recipeApi.getAll(),
        mealPlanApi.getAll(),
        shoppingListApi.getAll()
      ]);
      
      const recipes = recipesResult.status === 'fulfilled' ? recipesResult.value : [];
      const mealPlan = mealPlanResult.status === 'fulfilled' ? mealPlanResult.value : {};
      const shoppingList = shoppingListResult.status === 'fulfilled' ? shoppingListResult.value : [];
      
      // Check if any of the promises were rejected
      const errors = [
        recipesResult.status === 'rejected' && recipesResult.reason,
        mealPlanResult.status === 'rejected' && mealPlanResult.reason,
        shoppingListResult.status === 'rejected' && shoppingListResult.reason
      ].filter(Boolean);

      if (errors.length > 0) {
        console.warn('Some data failed to load:', errors);
      }

      setState({
        recipes,
        mealPlan,
        shoppingList,
        loading: false,
        error: errors.length > 0 ? 'Some data failed to load. Try refreshing.' : null,
        initialized: true
      });
    } catch (err) {
      console.error('Error loading data:', err);
      
      if (err.response?.status === 401) {
        setState(prev => ({
          ...prev,
          error: 'Session expired. Please login again.',
          loading: false
        }));
      } else {
        setState(prev => ({
          ...prev,
          error: 'Failed to load data. Please check your connection.',
          loading: false
        }));
      }
    }
  }, [isAuthenticated, token]);

  // Fetch data when authentication changes
  useEffect(() => {
    if (isAuthenticated && token && !authLoading) {
      // Small delay to ensure auth is fully processed
      const timer = setTimeout(() => {
        fetchAllData();
      }, 100);
      
      return () => clearTimeout(timer);
    } else if (!isAuthenticated) {
      setState({
        recipes: [],
        mealPlan: {},
        shoppingList: [],
        loading: false,
        error: null,
        initialized: false
      });
    }
  }, [isAuthenticated, token, authLoading, fetchAllData]);

  // Recipe actions
  const addRecipe = async (recipeData) => {
    try {
      const newRecipe = await recipeApi.create(recipeData);
      setState(prev => ({
        ...prev,
        recipes: [...prev.recipes, newRecipe]
      }));
      return newRecipe;
    } catch (err) {
      console.error('Error adding recipe:', err);
      throw err;
    }
  };

  const deleteRecipe = async (id) => {
    try {
      await recipeApi.delete(id);
      setState(prev => ({
        ...prev,
        recipes: prev.recipes.filter(recipe => recipe.id !== id)
      }));
    } catch (err) {
      console.error('Error deleting recipe:', err);
      throw err;
    }
  };

  // Meal plan actions
  const addToMealPlan = async (day, recipe) => {
    try {
      await mealPlanApi.add(day, recipe);
      setState(prev => ({
        ...prev,
        mealPlan: {
          ...prev.mealPlan,
          [day]: recipe
        }
      }));
    } catch (err) {
      console.error('Error adding to meal plan:', err);
      throw err;
    }
  };

  const removeFromMealPlan = async (key) => {
    try {
      await mealPlanApi.remove(key);
      const updatedMealPlan = { ...state.mealPlan };
      delete updatedMealPlan[key];
      setState(prev => ({
        ...prev,
        mealPlan: updatedMealPlan
      }));
    } catch (err) {
      console.error('Error removing from meal plan:', err);
      throw err;
    }
  };

  const clearMealPlan = async () => {
    try {
      await mealPlanApi.clearAll();
      setState(prev => ({
        ...prev,
        mealPlan: {}
      }));
    } catch (err) {
      console.error('Error clearing meal plan:', err);
      throw err;
    }
  };

  // Shopping list actions
  const generateShoppingList = async () => {
    try {
      const newShoppingList = await shoppingListApi.generate();
      setState(prev => ({
        ...prev,
        shoppingList: newShoppingList
      }));
      return newShoppingList;
    } catch (err) {
      console.error('Error generating shopping list:', err);
      throw err;
    }
  };

  const togglePurchased = async (id) => {
    try {
      const result = await shoppingListApi.togglePurchased(id);
      setState(prev => ({
        ...prev,
        shoppingList: prev.shoppingList.map(item => 
          item.id === id ? { ...item, is_checked: result.is_checked } : item
        )
      }));
    } catch (err) {
      console.error('Error toggling purchased status:', err);
      throw err;
    }
  };

  const clearPurchasedItems = async () => {
    try {
      await shoppingListApi.clearPurchased();
      setState(prev => ({
        ...prev,
        shoppingList: prev.shoppingList.filter(item => !item.is_checked)
      }));
    } catch (err) {
      console.error('Error clearing purchased items:', err);
      throw err;
    }
  };

  // Refresh data
  const refreshData = () => {
    fetchAllData();
  };

  // Reset data
  const resetData = () => {
    setState({
      recipes: [],
      mealPlan: {},
      shoppingList: [],
      loading: false,
      error: null,
      initialized: false
    });
  };

  const value = {
    state,
    dispatch: {
      addRecipe,
      deleteRecipe,
      addToMealPlan,
      removeFromMealPlan,
      clearMealPlan,
      generateShoppingList,
      togglePurchased,
      clearPurchasedItems,
      refreshData,
      resetData
    }
  };

  return (
    <RecipeContext.Provider value={value}>
      {children}
    </RecipeContext.Provider>
  );
};