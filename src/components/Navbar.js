import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChefHat, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/authContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();

  const navItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/recipes', label: 'Recipes', icon: '📝' },
    { path: '/add-recipe', label: 'Add Recipe', icon: '➕' },
    { path: '/meal-planner', label: 'Meal Planner', icon: '📅' },
    { path: '/shopping-list', label: 'Shopping List', icon: '🛒' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
    setIsMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <ChefHat className="brand-icon" />
          <Link to="/" className="brand-text">
            RecipeMaster
          </Link>
          {isAuthenticated && user && (
            <span className="user-greeting">
              Welcome, {user.username}!
            </span>
          )}
        </div>

        <button
          className="mobile-menu-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`nav-menu ${isMenuOpen ? 'nav-menu-open' : ''}`}>
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${
                location.pathname === item.path ? 'nav-link-active' : ''
              }`}
              onClick={() => setIsMenuOpen(false)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </Link>
          ))}

          {isAuthenticated ? (
            <>
              <div className="nav-user-info">
                <User size={16} />
                <span>{user?.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="nav-link logout-btn"
                aria-label="Logout"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`nav-link ${
                  location.pathname === '/login' ? 'nav-link-active' : ''
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className={`nav-link ${
                  location.pathname === '/register' ? 'nav-link-active' : ''
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;