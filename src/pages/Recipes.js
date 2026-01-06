import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useRecipeContext } from '../context/RecipeContext';
import { Search, Trash2, Clock, Users, Utensils } from 'lucide-react';

const Recipes = () => {
  const { state, dispatch } = useRecipeContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [deletingId, setDeletingId] = useState(null);
  const [showAddToMealPlanModal, setShowAddToMealPlanModal] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedMealType, setSelectedMealType] = useState('Breakfast');

  // Extract unique categories from recipes
  const categories = ['all', ...new Set(state.recipes.map(recipe => recipe.category).filter(Boolean))];

  // Days of week and meal types for meal plan modal
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];

  // Filter recipes based on search and category
  const filteredRecipes = state.recipes.filter(recipe => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (recipe.description && recipe.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      recipe.ingredients.some(ing => 
        ing.name.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesCategory = filterCategory === 'all' || recipe.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  const handleDeleteRecipe = async (recipeId) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      setDeletingId(recipeId);
      try {
        await dispatch.deleteRecipe(recipeId);
        alert('Recipe deleted successfully!');
      } catch (error) {
        alert('Failed to delete recipe. Please try again.');
      } finally {
        setDeletingId(null);
      }
    }
  };

  const handleAddToMealPlanClick = (recipe) => {
    setSelectedRecipe(recipe);
    setShowAddToMealPlanModal(true);
  };

  const handleAddToMealPlan = async () => {
    if (!selectedRecipe || !selectedDay || !selectedMealType) {
      alert('Please select a day and meal type');
      return;
    }

    const mealKey = `${selectedDay}-${selectedMealType}`;
    
    try {
      await dispatch.addToMealPlan(mealKey, selectedRecipe);
      alert(`"${selectedRecipe.name}" added to ${selectedDay} ${selectedMealType}!`);
      setShowAddToMealPlanModal(false);
      setSelectedRecipe(null);
    } catch (error) {
      alert('Failed to add recipe to meal plan. Please try again.');
    }
  };

  if (state.loading && state.recipes.length === 0) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading recipes...</p>
        </div>
      </div>
    );
  }

  if (state.error && state.recipes.length === 0) {
    return (
      <div className="page-container">
        <div className="error-state">
          <h3>Error Loading Data</h3>
          <p>{state.error}</p>
          <button onClick={dispatch.refreshData} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Recipe Collection</h1>
        <p className="page-subtitle">Manage and organize all your favorite recipes</p>
      </div>

      {/* Search and Filter Controls */}
      <div className="controls-section">
        <div className="search-box">
          <Search className="search-icon" size={20}/>
          <input
            type="text"
            placeholder="Search recipes or ingredients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-controls">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recipe Grid */}
      {filteredRecipes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💤</div>
          <h3>No recipes found</h3>
          <p>Try adjusting your search or add a new recipe</p>
          <Link to="/add-recipe" className="btn btn-primary">
            Add Your First Recipe
          </Link>
        </div>
      ) : (
        <div className="recipes-grid">
          {filteredRecipes.map(recipe => (
            <div key={recipe.id} className="recipe-card">
              <div className="recipe-image">
                {recipe.image ? (
                  <img src={recipe.image} alt={recipe.name} />
                ) : (
                  <div className="recipe-image-placeholder">
                    <Utensils size={32} />
                  </div>
                )}
              </div>
              
              <div className="recipe-content">
                <div className="recipe-header">
                  <h3 className="recipe-title">{recipe.name}</h3>
                  <button
                    onClick={() => handleDeleteRecipe(recipe.id)}
                    className="delete-btn"
                    aria-label={`Delete ${recipe.name}`}
                    disabled={deletingId === recipe.id}
                  >
                    {deletingId === recipe.id ? (
                      <div className="small-spinner"></div>
                    ) : (
                      <Trash2 size={16}/>
                    )}
                  </button>
                </div>
                
                <p className="recipe-description">
                  {recipe.description || 'No description available'}
                </p>
                
                <div className="recipe-meta">
                  <span className="meta-item">
                    <Clock size={16}/>
                    {recipe.prepTime} min
                  </span>
                  <span className="meta-item">
                    <Users size={16}/>
                    {recipe.servings} servings
                  </span>
                  {recipe.category && (
                    <span className="recipe-category">{recipe.category}</span>
                  )}
                </div>
                
                <div className="recipe-actions">
                  <Link
                    to={`/recipes/${recipe.id}`}
                    className="btn btn-outline"
                  >
                    View Recipe
                  </Link>
                  <button 
                    className="btn btn-secondary"
                    onClick={() => handleAddToMealPlanClick(recipe)}
                  >
                    <Utensils size={16} />
                    Add to Plan
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add to Meal Plan Modal */}
      {showAddToMealPlanModal && selectedRecipe && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Add "{selectedRecipe.name}" to Meal Plan</h2>
              <button
                onClick={() => setShowAddToMealPlanModal(false)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Day of the Week</label>
                <select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="form-input"
                >
                  {daysOfWeek.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label className="form-label">Meal Type</label>
                <select
                  value={selectedMealType}
                  onChange={(e) => setSelectedMealType(e.target.value)}
                  className="form-input"
                >
                  {mealTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
              
              <div className="recipe-preview">
                <h4>Recipe Details:</h4>
                <p><strong>Prep Time:</strong> {selectedRecipe.prepTime} minutes</p>
                <p><strong>Servings:</strong> {selectedRecipe.servings}</p>
                {selectedRecipe.category && <p><strong>Category:</strong> {selectedRecipe.category}</p>}
              </div>
            </div>
            
            <div className="modal-actions">
              <button
                onClick={() => setShowAddToMealPlanModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={handleAddToMealPlan}
                className="btn btn-primary"
              >
                Add to Meal Plan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Recipes;