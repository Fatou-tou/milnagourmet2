import React, { useReducer, useEffect, useCallback } from 'react';
import { AuthContext } from './AuthContextCore';
import { AuthUser, AuthContextType, LoginCredentials, RegisterData, ApiResponse, AuthResponse } from '@/types';
import { api, authService } from '@/services/api';
import { useApp } from './useApp';

// Types pour le state et les actions
interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_USER'; payload: AuthUser | null }
  | { type: 'SET_TOKEN'; payload: string | null }
  | { type: 'LOGOUT' }
  | { type: 'REFRESH_SUCCESS'; payload: { user: AuthUser; accessToken: string } }
  | { type: 'UPDATE_USER'; payload: AuthUser };

// État initial
const initialState: AuthState = {
  user: null,
  accessToken: null,
  isLoading: true,
  isAuthenticated: false,
};

// Reducer
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
      };
    case 'SET_TOKEN':
      return { ...state, accessToken: action.payload };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        accessToken: null,
        isAuthenticated: false,
      };
    case 'REFRESH_SUCCESS':
      return {
        ...state,
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        isAuthenticated: true,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: action.payload,
      };
    default:
      return state;
  }
}

// Context imported from core file

// Provider
export function AuthProvider({ children }: { children: React.ReactNode }) {
   const [state, dispatch] = useReducer(authReducer, initialState);
   const { dispatch: appDispatch } = useApp();

  // Login
  const login = useCallback(async (credentials: LoginCredentials) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await authService.login(credentials);

      dispatch({ type: 'SET_USER', payload: response.data!.user });
      dispatch({ type: 'SET_TOKEN', payload: response.data!.accessToken });

      // Mettre à jour le token dans le service API
      api.setAccessToken(response.data!.accessToken);

  // Notifier les autres contexts (AppContext) que l'utilisateur a été mis à jour
  window.dispatchEvent(new CustomEvent('authUpdated', { detail: response.data!.user }));

      return response;
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Register
  const register = useCallback(async (data: RegisterData): Promise<ApiResponse<AuthResponse>> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const response = await authService.register(data);

      dispatch({ type: 'SET_USER', payload: response.data!.user });
      dispatch({ type: 'SET_TOKEN', payload: response.data!.accessToken });

      // Mettre à jour le token dans le service API
      api.setAccessToken(response.data!.accessToken);

      // Notifier les autres contexts (AppContext) que l'utilisateur a été mis à jour
      window.dispatchEvent(new CustomEvent('authUpdated', { detail: response.data!.user }));

      // Show success toast with the message from backend
      if (response.message) {
        appDispatch({
          type: 'ADD_TOAST',
          payload: {
            id: Date.now().toString(),
            type: 'success',
            message: response.message,
            avatar: '/src/assets/milna-owner.jpg'
          }
        });
      }
      return response;
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [appDispatch]);

  // Logout
  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error);
    } finally {
      api.setAccessToken(null);
      dispatch({ type: 'LOGOUT' });
      // Vider le panier frontend lors de la déconnexion (sans toucher le backend)
      appDispatch({ type: 'CLEAR_CART_LOCAL' });
      // Notify other contexts
      window.dispatchEvent(new CustomEvent('authLogout'));
    }
  }, [appDispatch]);

  // Logout all devices
  const logoutAll = useCallback(async () => {
    try {
      await authService.logoutAll();
    } catch (error) {
      console.error('Erreur lors de la déconnexion globale:', error);
    } finally {
      api.setAccessToken(null);
      dispatch({ type: 'LOGOUT' });
      // Vider le panier frontend lors de la déconnexion (sans toucher le backend)
      appDispatch({ type: 'CLEAR_CART_LOCAL' });
      // Notify other contexts
      window.dispatchEvent(new CustomEvent('authLogout'));
    }
  }, [appDispatch]);

  // Refresh token
  const refreshToken = useCallback(async () => {
    try {
      const response = await authService.refreshToken();

      // Récupérer les informations utilisateur
      const userResponse = await authService.getProfile();

      dispatch({
        type: 'REFRESH_SUCCESS',
        payload: { user: userResponse.data!, accessToken: response.data!.accessToken }
      });

      // Notifier les autres contexts (AppContext) que l'utilisateur a été mis à jour
      window.dispatchEvent(new CustomEvent('authUpdated', { detail: userResponse.data! }));

      // Mettre à jour le token dans le service API
      api.setAccessToken(response.data!.accessToken);
    } catch (error) {
      console.error('Erreur lors du rafraîchissement du token:', error);
      api.setAccessToken(null);
      dispatch({ type: 'LOGOUT' });
      // Notify other contexts
      window.dispatchEvent(new CustomEvent('authLogout'));
      throw error;
    }
  }, []);

  // Update user information
  const updateUser = useCallback((user: AuthUser) => {
    dispatch({ type: 'UPDATE_USER', payload: user });
  }, []);

  // Écouter les événements de rafraîchissement du token depuis le service API
  useEffect(() => {
    const handleTokenRefreshed = async (event: CustomEvent) => {
      const { accessToken } = event.detail;
      dispatch({ type: 'SET_TOKEN', payload: accessToken });

      // Si on n'a pas les infos utilisateur, les récupérer
      if (!state.user) {
        try {
          const userResponse = await authService.getProfile();
          dispatch({ type: 'SET_USER', payload: userResponse.data });
        } catch (error) {
          console.error('Erreur lors de la récupération du profil:', error);
          // En cas d'erreur, déconnecter
          api.setAccessToken(null);
          dispatch({ type: 'LOGOUT' });
        }
      }
    };

    const handleAuthError = () => {
      api.setAccessToken(null);
      dispatch({ type: 'LOGOUT' });
      // Notify other contexts
      window.dispatchEvent(new CustomEvent('authLogout'));
    };

    window.addEventListener('tokenRefreshed', handleTokenRefreshed as EventListener);
    window.addEventListener('authError', handleAuthError);

    return () => {
      window.removeEventListener('tokenRefreshed', handleTokenRefreshed as EventListener);
      window.removeEventListener('authError', handleAuthError);
    };
  }, [state.user]);

  // Initialisation - essayer de rafraîchir le token au démarrage seulement si un token est stocké
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('accessToken');
      if (storedToken) {
        // Essayer de rafraîchir le token (refresh token devrait être dans le cookie httpOnly)
        try {
          await refreshToken();
          console.log('Token rafraîchi avec succès');
        } catch (error) {
          // Si le refresh échoue, nettoyer et considérer comme non connecté
          console.log('Utilisateur non connecté - refresh token invalide ou absent');
          api.setAccessToken(null);
          dispatch({ type: 'LOGOUT' });
          // Notifier les autres contexts
          window.dispatchEvent(new CustomEvent('authLogout'));
        }
      } else {
        // Pas de token stocké, considérer comme non connecté
        console.log('Aucun token stocké - utilisateur non connecté');
      }

      dispatch({ type: 'SET_LOADING', payload: false });
    };

    initializeAuth();
  }, [refreshToken]);

  const contextValue: AuthContextType = {
    user: state.user,
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    login,
    register,
    logout,
    logoutAll,
    refreshToken,
    updateUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

// Hook personnalisé
// useAuth hook moved to separate file to satisfy react-refresh/only-export-components