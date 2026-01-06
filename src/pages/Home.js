import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRecipeContext } from '../context/RecipeContext';
import { useAuth } from '../context/authContext';
import { ChefHat, Clock, Users, BarChart3, RefreshCw, AlertCircle } from 'lucide-react';

const Home = () => {
  const { state, dispatch } = useRecipeContext();
  const { isAuthenticated, loading: authLoading } = useAuth();

  // Auto-refresh data when component mounts if authenticated
  useEffect(() => {
    if (isAuthenticated && !authLoading && (!state.initialized || state.error)) {
      const timer = setTimeout(() => {
        dispatch.refreshData();
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, authLoading, state.initialized, state.error, dispatch]);

  const stats = [
    {
      icon: <ChefHat className="stat-icon" />,
      label: 'Total Recipes',
      value: state.recipes.length,
      color: 'text-blue'
    },
    {
      icon: <Clock className="stat-icon" />,
      label: 'Meals Planned',
      value: Object.keys(state.mealPlan).length,
      color: 'text-green'
    },
    {
      icon: <Users className="stat-icon" />,
      label: 'Active This Week',
      value: '7+',
      color: 'text-purple'
    },
    {
      icon: <BarChart3 className="stat-icon" />,
      label: 'Shopping Items',
      value: state.shoppingList.length,
      color: 'text-orange'
    }
  ];

  // Show loading state
  if (authLoading || (isAuthenticated && state.loading && !state.initialized)) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading your recipe manager...</p>
        </div>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!isAuthenticated && !authLoading) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <AlertCircle className="empty-icon" size={48} />
          <h3>Welcome to RecipeMaster</h3>
          <p>Please login or register to start managing your recipes</p>
          <div className="auth-actions">
            <Link to="/login" className="btn btn-primary">
              Login
            </Link>
            <Link to="/register" className="btn btn-outline">
              Register
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (state.error) {
    return (
      <div className="page-container">
        <div className="error-state">
          <AlertCircle size={48} color="#ef4444" />
          <h3>Connection Error</h3>
          <p>{state.error}</p>
          <div className="error-actions">
            <button onClick={dispatch.refreshData} className="btn btn-primary">
              <RefreshCw size={16} />
              Try Again
            </button>
            <Link to="/recipes" className="btn btn-outline">
              Go to Recipes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-heading">
            Organize Your Kitchen,<br />
            <span className="gradient-text">Simplify Your Cooking</span>
          </h1>
          <p className="hero-subtitle">
            Manage recipes, plan meals, and generate shopping lists all in one place.
            Save time and reduce food waste with smart meal planning.
          </p>
          <div className="hero-actions">
            <Link to="/add-recipe" className="btn btn-primary">
              Add Your First Recipe
            </Link>
            <Link to="/recipes" className="btn btn-secondary">
              Browse Recipes
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="recipe-card-preview">
            <div className="preview-image"></div>
            <div className="preview-content">
              <h3>Quick Pasta</h3>
              <p>30 min ● 4 servings</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <h2 className="section-heading">Your Cooking Journey</h2>
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div key={index} className="stat-card">
              <div className={`stat-icon-container ${stat.color}`}>
                {stat.icon}
              </div>
              <div className="stat-info">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="section-heading">Everything You Need</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📝</div>
            <h3>Recipe Collection</h3>
            <p>Store all your favorite recipes with ingredients, instructions, and cooking times.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Meal Planning</h3>
            <p>Plan your weekly meals and avoid last-minute cooking decisions.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛒</div>
            <h3>Shopping Lists</h3>
            <p>Automatically generate shopping lists from your meal plans.</p>
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="quick-links-section">
        <h2 className="section-heading">Get Started</h2>
        <div className="quick-links-grid">
          <Link to="/recipes" className="quick-link-card">
            <div className="quick-link-icon">👨‍🍳</div>
            <h3>View Recipes</h3>
            <p>Browse your recipe collection</p>
          </Link>
          <Link to="/meal-planner" className="quick-link-card">
            <div className="quick-link-icon">📋</div>
            <h3>Plan Meals</h3>
            <p>Schedule your weekly meals</p>
          </Link>
          <Link to="/shopping-list" className="quick-link-card">
            <div className="quick-link-icon">✅</div>
            <h3>Shopping List</h3>
            <p>Check your grocery items</p>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;