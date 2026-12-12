import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import './index.css';
import useTheme from './hooks/useTheme';

// Apply the saved theme before the first paint so there is no light flash on reload
// (Navbar uses the same rule: dark unless the user explicitly chose light)
document.documentElement.classList.toggle('dark', localStorage.getItem('theme') !== 'light');

function ThemedToastContainer() {
  const isDark = useTheme();
  return <ToastContainer position="top-right" autoClose={3000} theme={isDark ? 'dark' : 'light'} />;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <App />
          <ThemedToastContainer />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  </BrowserRouter>
);
