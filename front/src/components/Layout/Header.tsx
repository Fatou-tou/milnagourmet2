import React, { useState, useEffect } from 'react';
import { ShoppingCart, Menu, X, Phone, MessageCircle, User, LogOut, Settings } from 'lucide-react';
import { useApp } from '@/contexts/useApp';
import { useNavigate, Link } from 'react-router-dom';
import { useStoreHours } from '@/hooks/useStoreHours';
import { contactMilnaWhatsApp, callMilna } from '@/services/whatsapp';
import { Cart } from '@/components/Cart/Cart';
import { AuthModal } from '@/components/Auth/AuthModal';
import { UserProfile } from '@/components/User/UserProfile';
import { OrderManagement } from '@/components/Admin/OrderManagement';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import  {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import milnaLogo from '@/assets/milna-logo.png';
import { api } from '@/services/api';

export function Header() {
   const { state, dispatch } = useApp();
   const { logout } = useAuth();
   const navigate = useNavigate();
   const storeStatus = useStoreHours();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isOrderManagementOpen, setIsOrderManagementOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [navigation, setNavigation] = useState<{ name: string; href: string }[]>([]);
  const [loading, setLoading] = useState(true);

  // Charger la navigation depuis l'API
  useEffect(() => {
    const loadNavigation = async () => {
      try {
        const navData = await api.getNavigation();
        setNavigation(navData.data as { name: string; href: string }[]);
      } catch (error) {
        console.error('Erreur lors du chargement de la navigation:', error);
        // Fallback vers la navigation par défaut
        setNavigation([
          { name: 'Accueil', href: '#home' },
          { name: 'Catalogue', href: '#catalog' },
          { name: 'Témoignages', href: '#testimonials' },
          { name: 'Contact', href: '#contact' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    loadNavigation();
  }, []);

  return (
    <>
      {/* Barre de statut du magasin - Pleine largeur */}
      <div className={cn(
        'fixed top-0 left-0 right-0 z-50 text-center py-2 text-sm font-medium transition-colors',
        storeStatus.isOpen 
          ? 'bg-gradient-to-r from-primary via-primary/90 to-primary text-primary-foreground' 
          : 'bg-gradient-to-r from-muted via-muted/90 to-muted text-muted-foreground'
      )}>
        <span className="mr-2">
          {storeStatus.isOpen ? <i className="fa-solid fa-shop text-green-500"></i> : <i className="fa-solid fa-shop text-red-500"></i>}
        </span>
        {storeStatus.message}
        {storeStatus.nextChange && (
          <span className="ml-2 text-xs opacity-80">
            • {storeStatus.nextChange}
          </span>
        )}
      </div>

      <header className="fixed top-8 left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4">

          {/* Navigation principale */}
          <nav className="flex items-center justify-between py-4">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <img 
                src={milnaLogo} 
                alt="Milna Gourmet" 
                className="h-12 w-12 animate-pulse-soft"
              />
              <div>
                <h1 className="text-xl font-bold text-primary">Milna Gourmet</h1>
                <p className="text-xs text-muted-foreground">Le Salon du Yaourt</p>
              </div>
            </div>

            {/* Navigation desktop */}
            <div className="hidden md:flex items-center space-x-8">
              {navigation.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="text-foreground hover:text-primary transition-colors font-medium"
                >
                  {item.name}
                </a>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-4">
              {/* Panier */}
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 text-foreground hover:text-primary transition-colors"
              >
                <ShoppingCart className="h-6 w-6" />
                {state.cart.itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse-soft">
                    {state.cart.itemCount}
                  </span>
                )}
              </button>

              {/* Authentification - Masqué sur mobile */}
              <div className="hidden md:flex items-center space-x-2">
                {state.user ? (
                  <>
                    <button
                      onClick={() => navigate('/profile')}
                      className="flex items-center space-x-2 px-3 py-2 text-primary hover:bg-primary/10 rounded-lg transition-all hover:scale-105 hover:shadow-md"
                      title="Mon profil"
                    >
                      <User className="h-5 w-5" />
                      <span className="text-sm font-medium">
                        {state.user?.nomComplet?.split(' ')[0] || ''}
                      </span>
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await logout();
                        } catch (error) {
                          console.error('Erreur lors de la déconnexion:', error);
                        }
                        dispatch({ type: 'SET_USER', payload: null });
                        dispatch({
                          type: 'ADD_TOAST',
                          payload: {
                            id: Date.now().toString(),
                            type: 'success',
                            message: 'Déconnexion. À bientôt !'
                          }
                        });
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-all hover:scale-110"
                      title="Se déconnecter"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setAuthMode('login');
                        setIsAuthModalOpen(true);
                      }}
                      className="px-4 py-2 text-primary hover:bg-primary/10 rounded-lg transition-all hover:scale-105 hover:shadow-md text-sm font-medium"
                    >
                      Connexion
                    </button>
                    <button
                      onClick={() => {
                        setAuthMode('register');
                        setIsAuthModalOpen(true);
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-lg hover:shadow-lg hover:scale-105 transition-all text-sm font-medium"
                    >
                      S'inscrire
                    </button>
                  </>
                )}
              </div>

              {/* Dashboard propriétaire */}
              <button
                onClick={() => window.open('/dashboard', '_blank')}
                className="p-2 text-foreground hover:text-primary transition-colors"
                title="Tableau de bord"
              >
                <Settings className="h-6 w-6" />
              </button>

              {/* Contact rapide */}
              <div className="hidden md:flex items-center space-x-2">
                <button
                  onClick={async () => await contactMilnaWhatsApp()}
                  className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors"
                  title="WhatsApp"
                >
                  {/* <MessageCircle className="h-5 w-5" /> */}
                  <FontAwesomeIcon icon={faWhatsapp} className="h-5 w-5" />
                </button>
                <button
                  onClick={async () => await callMilna()}
                  className="p-2 text-primary hover:bg-primary/10 rounded-full transition-colors"
                  title="Appeler"
                >
                  <Phone className="h-5 w-5" />
                </button>
              </div>

              {/* Menu mobile */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2"
              >
                {isMobileMenuOpen ? (
                  <X className="h-6 w-6" />
                ) : (
                  <Menu className="h-6 w-6" />
                )}
              </button>
            </div>
          </nav>
        </div>

        {/* Menu mobile */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-background/95 backdrop-blur-sm border-t border-border animate-slide-up shadow-lg">
            <div className="container mx-auto px-4 py-6 space-y-6">
              {/* Navigation links */}
              <div className="space-y-2">
                {navigation.map((item, index) => (
                  <a
                    key={item.name}
                    href={item.href}
                    className="block py-3 px-4 text-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-all hover:translate-x-2 font-medium"
                    onClick={() => setIsMobileMenuOpen(false)}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    {item.name}
                  </a>
                ))}
              </div>

              {/* Auth buttons for mobile */}
              {!state.user ? (
                <div className="flex flex-col space-y-3 pt-4 border-t border-border">
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setIsAuthModalOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-3 px-4 text-primary hover:bg-primary/10 rounded-lg transition-all hover:scale-105 font-medium"
                  >
                    Connexion
                  </button>
                  <button
                    onClick={() => {
                      setAuthMode('register');
                      setIsAuthModalOpen(true);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-3 px-4 bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-lg hover:shadow-lg hover:scale-105 transition-all font-medium"
                  >
                    S'inscrire
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-3 pt-4 border-t border-border">
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-3 px-4 text-primary hover:bg-primary/10 rounded-lg transition-all hover:scale-105 font-medium"
                  >
                    <User className="h-5 w-5 inline mr-2" />
                    Mon Profil
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await logout();
                      } catch (error) {
                        console.error('Erreur lors de la déconnexion:', error);
                      }
                      dispatch({ type: 'SET_USER', payload: null });
                      dispatch({
                        type: 'ADD_TOAST',
                        payload: {
                          id: Date.now().toString(),
                          type: 'success',
                          message: 'Déconnexion. À bientôt !'
                        }
                      });
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full py-3 px-4 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-all hover:scale-105 font-medium"
                  >
                    <LogOut className="h-5 w-5 inline mr-2" />
                    Se déconnecter
                  </button>
                </div>
              )}

              {/* Contact actions */}
              <div className="flex space-x-4 pt-4 border-t border-border">
                <button
                  onClick={async () => {
                    await contactMilnaWhatsApp();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 text-primary hover:bg-primary/5 px-4 py-2 rounded-lg transition-all hover:scale-105 font-medium"
                >
                  <FontAwesomeIcon icon={faWhatsapp} className="h-5 w-5" />
                  <span>WhatsApp</span>
                </button>
                <button
                  onClick={async () => {
                    await callMilna();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-2 text-primary hover:bg-primary/5 px-4 py-2 rounded-lg transition-all hover:scale-105 font-medium"
                >
                  <Phone className="h-5 w-5" />
                  <span>Appeler</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Spacer pour le header fixe et la barre de statut */}
      <div className="h-40" />

      {/* Cart Component */}
      <Cart isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)}
        initialMode={authMode}
      />

      {/* User Profile Modal */}
      <UserProfile
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />

      {/* Order Management Modal */}
      <OrderManagement
        isOpen={isOrderManagementOpen}
        onClose={() => setIsOrderManagementOpen(false)}
      />
    </>
  );
}
