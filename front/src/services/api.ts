import { AuthUser, RefreshResponse, ProductCategoryItem } from '@/types';

// Types pour les réponses API
interface ApiResponse<T = unknown> {
  status: string;
  message: string;
  data?: T;
}

// Classe pour gérer les requêtes API avec interceptors
class ApiService {
  private baseURL: string;
  private accessToken: string | null = null;
  private refreshPromise: Promise<void> | null = null;

  constructor() {
    this.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    // Charger le token depuis localStorage au démarrage
    const storedToken = localStorage.getItem('accessToken');
    if (storedToken) {
      this.accessToken = storedToken;
    }
  }

  // Définir le token d'accès
  setAccessToken(token: string | null) {
    this.accessToken = token;
    if (token) {
      localStorage.setItem('accessToken', token);
    } else {
      localStorage.removeItem('accessToken');
    }
  }

  // Vérifier si un token est disponible
  hasToken(): boolean {
    return !!this.accessToken;
  }

  // Fonction pour rafraîchir le token
  private async refreshAccessToken(): Promise<void> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const response = await fetch(`${this.baseURL}/api/auth/refresh`, {
          method: 'POST',
          credentials: 'include', // Pour envoyer les cookies
        });

        if (!response.ok) {
          throw new Error('Échec du rafraîchissement du token');
        }

        const data: ApiResponse<RefreshResponse> = await response.json();
        this.accessToken = data.data!.accessToken;

        // Notifier l'AuthContext du nouveau token
        window.dispatchEvent(new CustomEvent('tokenRefreshed', {
          detail: { accessToken: this.accessToken }
        }));

      } catch (error) {
        // En cas d'échec, déconnecter l'utilisateur
        window.dispatchEvent(new CustomEvent('authError'));
        throw error;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  // Méthode principale pour faire des requêtes
  async request<T = unknown>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;

    // Ajouter le token d'accès si disponible
    const headers = new Headers(options.headers);
    if (this.accessToken && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${this.accessToken}`);
    }
    headers.set('Content-Type', 'application/json');

    const config: RequestInit = {
      ...options,
      headers,
      credentials: 'include', // Pour envoyer les cookies automatiquement
    };

    let response = await fetch(url, config);

    // Si 401, essayer de rafraîchir le token
    if (response.status === 401 && this.accessToken) {
      try {
        await this.refreshAccessToken();

        // Retry avec le nouveau token
        const retryHeaders = new Headers(headers);
        if (this.accessToken) {
          retryHeaders.set('Authorization', `Bearer ${this.accessToken}`);
        }

        response = await fetch(url, {
          ...config,
          headers: retryHeaders,
        });
      } catch (refreshError) {
        // Si le refresh échoue, propager l'erreur originale
        throw new Error('Session expirée, veuillez vous reconnecter');
      }
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Erreur ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  // Méthodes de commodité
  async get<T = unknown>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }
  async post<T = unknown, D = unknown>(endpoint: string, data?: D): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
  async put<T = unknown, D = unknown>(endpoint: string, data?: D): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
  async delete<T = unknown>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }

  // Méthodes spécifiques pour les données du site
  async getStoreHours() {
    return this.get('/api/site/store-hours');
  }

  async getNavigation() {
    return this.get('/api/site/navigation');
  }

  async getHeroData() {
    return this.get('/api/site/hero');
  }

  async getCatalogSectionData() {
    return this.get('/api/site/catalog-section');
  }

  async getTestimonials() {
    return this.get('/api/site/testimonials');
  }

  async createTestimonial(testimonialData: unknown) {
    return this.post('/api/site/testimonials', testimonialData);
  }

  async getContactSectionData() {
    return this.get('/api/site/contact-section');
  }

  async getContactInfo() {
    return this.get('/api/site/contact');
  }

  async getSocialMedia() {
    return this.get('/api/site/social-media');
  }

  

  // Méthodes spécifiques pour les produits
  async getProducts() {
    return this.get('/api/products');
  }

  async getProductCategories() {
    return this.get('/api/categories');
  }

  async createProductCategory(category: Omit<ProductCategoryItem, 'id'>) {
    return this.post('/api/categories', category);
  }

  // Méthodes pour les commandes
  async createOrder(orderData: unknown) {
    return this.post('/api/orders', orderData);
  }

  async getOrders() {
    return this.get('/api/orders');
  }

  async updateOrderStatus(orderId: string, status: string) {
    return this.put(`/api/orders/${orderId}/status`, { status });
  }

  // Users & delivery resources
  async getUsers() { return this.get('/api/users'); }
  async getDeliveryZones() { return this.get('/api/delivery-zones'); }
  async getDeliveryPersons() { return this.get('/api/delivery-persons'); }

  // Promotions (admin)
  async getPromotions() { return this.get('/api/promotions'); }
  async createPromotion(promotionData: unknown) { return this.post('/api/promotions', promotionData); }
  async updatePromotion(promotionId: string, data: unknown) { return this.put(`/api/promotions/${promotionId}`, data); }
  async deletePromotion(promotionId: string) { return this.delete(`/api/promotions/${promotionId}`); }

  // Creation endpoints
  async getCreationSizes() { return this.get('/api/creation/tailles'); }
  async getCreationOptions() {
    // Récupérer fruits, sauces, céréales et les renvoyer ensemble
    const fruitsResp = await this.get('/api/creation/fruits');
    const saucesResp = await this.get('/api/creation/sauces');
    const cerealesResp = await this.get('/api/creation/cereales');
    return {
      data: {
        fruits: (fruitsResp.data as Array<{nom: string}> ?? []).map(fruit => fruit.nom),
        sauces: (saucesResp.data as Array<{nom: string}> ?? []).map(sauce => sauce.nom),
        cereales: (cerealesResp.data as Array<{nom: string}> ?? []).map(cereale => cereale.nom)
      }
    } as ApiResponse<{fruits: string[], sauces: string[], cereales: string[]}>;
  }
}

// Instance globale
export const api = new ApiService();

// Service d'authentification
export const authService = {
  async login(credentials: { telephone: string; password: string }) {
    const response = await api.post<{ user: AuthUser; accessToken: string }, { telephone: string; password: string }>('/api/auth/login', credentials);
    if (response.data?.accessToken) {
      api.setAccessToken(response.data.accessToken);
    }
    return response;
  },

  async register(data: { telephone: string; nomComplet: string; zoneLivraison: string; password: string; confirmPassword: string }) {
    const response = await api.post<{ user: AuthUser; accessToken: string }, { telephone: string; nomComplet: string; zoneLivraison: string; password: string; confirmPassword: string }>('/api/auth/register', data);
    if (response.data?.accessToken) {
      api.setAccessToken(response.data.accessToken);
    }
    return response;
  },

  async logout() {
    const response = await api.post('/api/auth/logout');
    api.setAccessToken(null);
    return response;
  },

  async logoutAll() {
    return api.post('/api/auth/logout-all');
  },

  async refreshToken() {
    const response = await api.post<{ accessToken: string }>('/api/auth/refresh');
    if (response.data?.accessToken) {
      api.setAccessToken(response.data.accessToken);
    }
    return response;
  },

  async getProfile() {
    return api.get<AuthUser>('/api/auth/me');
  },

  async deleteAccount() {
    return api.delete('/api/auth/account');
  },
};

// Service pour les données du site
export const siteService = {
  async getStoreHours() {
    return api.get('/api/site/store-hours');
  },

  async getNavigation() {
    return api.get('/api/site/navigation');
  },

  async getHeroData() {
    return api.get('/api/site/hero');
  },

  async getCatalogSectionData() {
    return api.get('/api/site/catalog-section');
  },

  async getTestimonials() {
    return api.get('/api/site/testimonials');
  },

  async getContactSectionData() {
    return api.get('/api/site/contact-section');
  },

  async getContactInfo() {
    return api.get('/api/site/contact');
  },
  async getSocialMedia() {
    return api.get('/api/site/social-media');
  },
};
