import React, { useState } from 'react';
import { useRecipeContext } from '../context/RecipeContext';
import { Plus, Utensils, Clock, Trash2, X, AlertCircle } from 'lucide-react';

const MealPlanner = () => {
  const { state, dispatch } = useRecipeContext();
  
  const [selectedDay, setSelectedDay] = useState(null);
  const [selectedMealType, setSelectedMealType] = useState(null);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];

  const handleAddToMealPlan = async (recipe) => {
    if (selectedDay && selectedMealType) {
      try {
        await dispatch.addToMealPlan(`${selectedDay}-${selectedMealType}`, recipe);
        setShowRecipeModal(false);
      } catch (error) {
        alert('Failed to add to meal plan. Please try again.');
      }
    }
  };

  const handleRemoveFromMealPlan = async (day, mealType, e) => {
    e.stopPropagation();
    const mealKey = `${day}-${mealType}`;
    
    if (window.confirm(`Remove ${state.mealPlan[mealKey]?.name} from ${day} ${mealType}?`)) {
      try {
        await dispatch.removeFromMealPlan(mealKey);
      } catch (error) {
        alert('Failed to remove from meal plan. Please try again.');
      }
    }
  };

  const handleClearMealPlan = async () => {
    try {
      await dispatch.clearMealPlan();
      setShowClearConfirm(false);
    } catch (error) {
      alert('Failed to clear meal plan. Please try again.');
    }
  };

  const handleGenerateShoppingList = async () => {
    setIsGenerating(true);
    try {
      await dispatch.generateShoppingList();
      alert('Shopping list generated! Check the Shopping List page.');
    } catch (error) {
      alert('Failed to generate shopping list. Please add meals to your plan first.');
    } finally {
      setIsGenerating(false);
    }
  };

  const getMealForSlot = (day, mealType) => {
    return state.mealPlan[`${day}-${mealType}`];
  };

  const totalPlannedMeals = Object.keys(state.mealPlan).length;

  if (state.loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading meal planner...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Meal Planner</h1>
        <p className="page-subtitle">
          Plan your weekly meals and save time • {totalPlannedMeals} meals planned
        </p>
      </div>

      {/* Weekly Calendar */}
      <div className="meal-planner">
        <div className="planner-header">
          <div className="time-column"></div>
          {daysOfWeek.map(day => (
            <div key={day} className="day-header">
              <span className="day-name">{day}</span>
              <span className="day-date">{/* Optional: Add dates here */}</span>
            </div>
          ))}
        </div>

        <div className="planner-body">
          {mealTypes.map(mealType => (
            <div key={mealType} className="meal-row">
              <div className="meal-type-header">
                <Utensils size={16}/>
                <span>{mealType}</span>
              </div>
              
              {daysOfWeek.map(day => {
                const mealKey = `${day}-${mealType}`;
                const meal = getMealForSlot(day, mealType);
                
                return (
                  <div
                    key={mealKey}
                    className={`meal-slot ${meal ? 'has-meal' : 'empty-meal'}`}
                    onClick={() => {
                      setSelectedDay(day);
                      setSelectedMealType(mealType);
                      setShowRecipeModal(true);
                    }}
                  >
                    {meal ? (
                      <div className="scheduled-meal">
                        <div className="meal-header">
                          <h4 className="meal-title">{meal.name}</h4>
                          <button
                            className="meal-delete-btn"
                            onClick={(e) => handleRemoveFromMealPlan(day, mealType, e)}
                            title={`Remove ${meal.name}`}
                            aria-label={`Remove ${meal.name} from ${day} ${mealType}`}
                          >
                            <Trash2 size={14}/>
                          </button>
                        </div>
                        <div className="meal-meta">
                          <Clock size={12}/>
                          <span>{meal.prepTime} min</span>
                          <span className="servings">{meal.servings} servings</span>
                        </div>
                        {meal.category && (
                          <span className="meal-category">{meal.category}</span>
                        )}
                      </div>
                    ) : (
                      <div className="empty-slot">
                        <Plus size={20}/>
                        <span>Add Meal</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <div className="planner-actions">
        <button
          className="btn btn-primary"
          onClick={handleGenerateShoppingList}
          disabled={totalPlannedMeals === 0 || isGenerating}
        >
          {isGenerating ? 'Generating...' : 'Generate Shopping List'}
          {totalPlannedMeals > 0 && (
            <span className="badge">{totalPlannedMeals}</span>
          )}
        </button>
        
        <button
          className="btn btn-outline btn-danger"
          onClick={() => setShowClearConfirm(true)}
          disabled={totalPlannedMeals === 0}
        >
          <Trash2 size={16}/>
          Clear All Meals
        </button>
      </div>

      {/* Empty State */}
      {totalPlannedMeals === 0 && !state.loading && (
        <div className="empty-state">
          <Utensils className="empty-icon" size={48}/>
          <h3>No meals planned yet</h3>
          <p>Click on any meal slot to start planning your week</p>
        </div>
      )}

      {/* Recipe Selection Modal */}
      {showRecipeModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Select Recipe for {selectedDay} {selectedMealType}</h2>
              <button
                onClick={() => setShowRecipeModal(false)}
                className="modal-close-btn"
                aria-label="Close modal"
              >
                <X size={20}/>
              </button>
            </div>
            
            <div className="recipe-grid-modal">
              {state.recipes.length === 0 ? (
                <div className="empty-state">
                  <p>No recipes available. Add some recipes first!</p>
                </div>
              ) : (
                state.recipes.map(recipe => (
                  <div
                    key={recipe.id}
                    className="recipe-option"
                    onClick={() => handleAddToMealPlan(recipe)}
                  >
                    <div className="recipe-option-header">
                      <h4>{recipe.name}</h4>
                      <span className="recipe-time">{recipe.prepTime} min</span>
                    </div>
                    <p className="recipe-description">{recipe.description}</p>
                    <div className="recipe-meta">
                      <span className="servings">{recipe.servings} servings</span>
                      {recipe.category && (
                        <span className="category-tag">{recipe.category}</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
            
            <div className="modal-actions">
              <button
                onClick={() => setShowRecipeModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="modal-overlay">
          <div className="modal-content confirm-modal">
            <div className="confirm-icon">
              <AlertCircle size={48} color="#ef4444"/>
            </div>
            <h2>Clear All Meals?</h2>
            <p>This will remove all meals from your weekly plan. This action cannot be undone.</p>
            <div className="confirm-actions">
              <button
                onClick={handleClearMealPlan}
                className="btn btn-danger"
              >
                Yes, Clear All
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MealPlanner;