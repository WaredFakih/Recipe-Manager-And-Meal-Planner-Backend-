import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useRecipeContext } from '../context/RecipeContext';
import { ArrowLeft, Clock, Users, ChefHat, Utensils, Trash2 } from 'lucide-react';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = useRecipeContext();
  
  const [isDeleting, setIsDeleting] = useState(false);
  const [showAddToMealPlanModal, setShowAddToMealPlanModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [selectedMealType, setSelectedMealType] = useState('Breakfast');

  // Days of week and meal types for meal plan modal
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];

  // Find the recipe by ID
  const recipe = state.recipes.find(recipe => recipe.id === parseInt(id));

  // If recipe not found, show error
  if (!recipe) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <h2>Recipe Not Found</h2>
          <p>The recipe you're looking for doesn't exist.</p>
          <Link to="/recipes" className="btn btn-primary">
            Back to Recipes
          </Link>
        </div>
      </div>
    );
  }

  const handleDeleteRecipe = async () => {
    if (window.confirm(`Are you sure you want to delete "${recipe.name}"?`)) {
      setIsDeleting(true);
      try {
        await dispatch.deleteRecipe(recipe.id);
        navigate('/recipes');
      } catch (error) {
        alert('Failed to delete recipe. Please try again.');
        setIsDeleting(false);
      }
    }
  };

  const handleAddToMealPlanClick = () => {
    setShowAddToMealPlanModal(true);
  };

  const handleAddToMealPlan = async () => {
    if (!selectedDay || !selectedMealType) {
      alert('Please select a day and meal type');
      return;
    }

    const mealKey = `${selectedDay}-${selectedMealType}`;
    
    try {
      await dispatch.addToMealPlan(mealKey, recipe);
      alert(`"${recipe.name}" added to ${selectedDay} ${selectedMealType}!`);
      setShowAddToMealPlanModal(false);
    } catch (error) {
      alert('Failed to add recipe to meal plan. Please try again.');
    }
  };

  return (
    <div className="page-container">
      {/* Header with Back Button */}
      <div className="recipe-detail-header">
        <button
          onClick={() => navigate(-1)}
          className="btn btn-outline btn-sm"
        >
          <ArrowLeft size={16}/>
          Back
        </button>
        
        <div className="recipe-actions">
          <button
            onClick={handleAddToMealPlanClick}
            className="btn btn-primary btn-sm"
          >
            <Utensils size={16}/>
            Add to Meal Plan
          </button>
          
          <button
            onClick={handleDeleteRecipe}
            className="btn btn-danger btn-sm"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <div className="small-spinner"></div>
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16}/>
                Delete Recipe
              </>
            )}
          </button>
        </div>
      </div>

      {/* Recipe Hero Section */}
      <div className="recipe-hero">
        <div className="recipe-hero-content">
          <div className="recipe-badge-group">
            {recipe.category && (
              <span className="recipe-badge category">{recipe.category}</span>
            )}
            <span className="recipe-badge time">
              <Clock size={14}/>
              {recipe.prepTime} min
            </span>
            <span className="recipe-badge servings">
              <Users size={14}/>
              {recipe.servings} servings
            </span>
          </div>
          
          <h1 className="recipe-title">{recipe.name}</h1>
          <p className="recipe-description">
            {recipe.description || 'No description available'}
          </p>
        </div>
        
        <div className="recipe-hero-placeholder">
          <ChefHat size={48}/>
          <span>Recipe Image</span>
        </div>
      </div>

      {/* Recipe Content Grid */}
      <div className="recipe-content-grid">
        {/* Ingredients Section */}
        <section className="ingredients-section">
          <h2 className="section-title">
            <Utensils size={20}/>
            Ingredients
          </h2>
          <div className="ingredients-list">
            {recipe.ingredients && recipe.ingredients.length > 0 ? (
              recipe.ingredients.map((ingredient, index) => (
                <div key={index} className="ingredient-item">
                  <span className="ingredient-name">{ingredient.name}</span>
                  {ingredient.quantity && (
                    <span className="ingredient-quantity">{ingredient.quantity}</span>
                  )}
                </div>
              ))
            ) : (
              <div className="ingredient-item">
                <span className="ingredient-name">No ingredients listed</span>
              </div>
            )}
          </div>
        </section>

        {/* Instructions Section */}
        <section className="instructions-section">
          <h2 className="section-title">
            <ChefHat size={20}/>
            Instructions
          </h2>
          <div className="instructions-list">
            {recipe.instructions && recipe.instructions.length > 0 ? (
              recipe.instructions.map((instruction, index) => (
                <div key={index} className="instruction-step">
                  <div className="step-number">{index + 1}</div>
                  <div className="step-content">
                    {instruction}
                  </div>
                </div>
              ))
            ) : (
              <div className="instruction-step">
                <div className="step-number">1</div>
                <div className="step-content">
                  No instructions available. Follow your cooking instincts!
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Quick Actions Footer */}
      <div className="recipe-footer-actions">
        <button
          onClick={handleAddToMealPlanClick}
          className="btn btn-primary"
        >
          <Utensils size={16}/>
          Add to Meal Plan
        </button>
        <Link
          to="/recipes"
          className="btn btn-outline"
        >
          Back to Recipes
        </Link>
      </div>

      {/* Add to Meal Plan Modal */}
      {showAddToMealPlanModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Add "{recipe.name}" to Meal Plan</h2>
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
                <p><strong>Prep Time:</strong> {recipe.prepTime} minutes</p>
                <p><strong>Servings:</strong> {recipe.servings}</p>
                {recipe.category && <p><strong>Category:</strong> {recipe.category}</p>}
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

export default RecipeDetail;