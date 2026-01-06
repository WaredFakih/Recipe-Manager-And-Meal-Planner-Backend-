import React, { useState } from 'react';
import { useRecipeContext } from '../context/RecipeContext';
import { ShoppingCart, Check, Trash2 } from 'lucide-react';

const ShoppingList = () => {
  const { state, dispatch } = useRecipeContext();
  
  const [purchasedItems, setPurchasedItems] = useState(new Set());
  const [isClearing, setIsClearing] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const togglePurchased = async (itemId) => {
    setTogglingId(itemId);
    try {
      await dispatch.togglePurchased(itemId);
      setPurchasedItems(prev => {
        const newSet = new Set(prev);
        if (newSet.has(itemId)) {
          newSet.delete(itemId);
        } else {
          newSet.add(itemId);
        }
        return newSet;
      });
    } catch (error) {
      alert('Failed to update item. Please try again.');
    } finally {
      setTogglingId(null);
    }
  };

  const clearPurchased = async () => {
    setIsClearing(true);
    try {
      await dispatch.clearPurchasedItems();
      setPurchasedItems(new Set());
    } catch (error) {
      alert('Failed to clear purchased items. Please try again.');
    } finally {
      setIsClearing(false);
    }
  };

  const progress = state.shoppingList.length > 0
    ? (purchasedItems.size / state.shoppingList.length) * 100
    : 0;

  if (state.loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading shopping list...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Shopping List</h1>
        <p className="page-subtitle">
          {state.shoppingList.length} items • {Math.round(progress)}% completed
        </p>
      </div>

      {state.shoppingList.length > 0 && (
        <div className="progress-section">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="progress-stats">
            <span>{purchasedItems.size} of {state.shoppingList.length} items purchased</span>
          </div>
        </div>
      )}

      <div className="shopping-actions">
        {purchasedItems.size > 0 && (
          <button 
            onClick={clearPurchased} 
            className="btn btn-outline"
            disabled={isClearing}
          >
            {isClearing ? 'Clearing...' : (
              <>
                <Trash2 size={16}/>
                Clear Purchased
              </>
            )}
          </button>
        )}
      </div>

      {state.shoppingList.length === 0 ? (
        <div className="empty-state">
          <ShoppingCart className="empty-icon" size={48}/>
          <h3>Your shopping list is empty</h3>
          <p>Add recipes to your meal plan and generate a shopping list</p>
        </div>
      ) : (
        <div className="shopping-list">
          {state.shoppingList.map((item, index) => (
            <div
              key={item.id || index}
              className={`shopping-item ${item.is_checked ? 'purchased' : ''}`}
            >
              <label className="item-checkbox">
                <input
                  type="checkbox"
                  checked={item.is_checked || false}
                  onChange={() => togglePurchased(item.id || index)}
                  disabled={togglingId === (item.id || index)}
                />
                <span className="checkmark">
                  {togglingId === (item.id || index) ? (
                    <div className="small-spinner"></div>
                  ) : (
                    <Check size={14}/>
                  )}
                </span>
              </label>
              
              <div className="item-details">
                <span className="item-name">{item.name}</span>
                {item.quantity && (
                  <span className="item-quantity">{item.quantity}</span>
                )}
                {item.recipe && (
                  <span className="item-recipe">for {item.recipe}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ShoppingList;