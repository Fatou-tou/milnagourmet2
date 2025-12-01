import React, { useEffect, useRef, useState } from 'react';
import { Star, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import heroImage from '@/assets/hero-banner.jpg';
import { api } from '@/services/api';
import { HeroData } from '@/types';

export function HeroSection() {
  const parallaxRef = useRef<HTMLDivElement>(null);
  const [heroData, setHeroData] = useState<HeroData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      if (parallaxRef.current) {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        parallaxRef.current.style.transform = `translateY(${rate}px)`;
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const loadHeroData = async () => {
      try {
        console.log('Chargement des données Hero depuis l\'API...');
        setLoading(true);

        const data = await api.getHeroData();
        setHeroData(data.data as HeroData);

        console.log('Données Hero chargées depuis l\'API');
      } catch (error) {
        console.error('Erreur lors du chargement des données Hero:', error);
        setHeroData(null);
      } finally {
        setLoading(false);
      }
    };

    loadHeroData();
  }, []);

  const scrollToCatalog = () => {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading || !heroData) {
    return (
      <section id="home" className="relative min-h-screen flex items-center overflow-hidden -mt-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="home" className="relative min-h-screen flex items-center overflow-hidden -mt-8">
      {/* Background avec parallax amélioré */}
      <div className="absolute inset-0 parallax">
        <div
          ref={parallaxRef}
          className="parallax-layer bg-cover bg-center bg-no-repeat transform-gpu transition-transform duration-1000 ease-out"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
            height: '120%',
            width: '120%',
            top: '-10%',
            left: '-10%'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/85 via-background/65 to-background/45 animate-pulse-soft" />
        <div className="absolute inset-0 bg-gradient-to-t from-background/25 via-transparent to-background/15" />
      </div>

      {/* Contenu */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-4xl mx-auto text-center lg:text-left">
          {/* Badge */}
          <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6 animate-fade-in-up mx-auto lg:mx-0">
            <Star className="h-4 w-4 fill-current" />
            <span className="text-sm font-medium">{heroData.badge}</span>
          </div>

          {/* Titre principal avec effet 3D */}
          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-fade-in-up transform-gpu">
            <span className="text-white drop-shadow-2xl text-stroke">{heroData.title}</span>
            <br className="hidden sm:block" />
            <span className="sm:ml-0 lg:ml-0 bg-gradient-to-r from-white via-yellow-100 to-white bg-clip-text text-transparent animate-pulse-soft relative drop-shadow-2xl">
              Milna Gourmet
              <div className="absolute inset-0 bg-gradient-to-r from-white/30 via-yellow-100/30 to-white/30 blur-xl opacity-70 animate-pulse-soft" />
            </span>
          </h1>

          {/* Sous-titre avec effet de profondeur */}
          <p className="text-base sm:text-lg md:text-xl text-white/90 mb-8 max-w-2xl animate-fade-in-up transform-gpu drop-shadow-xl mx-auto lg:mx-0 font-medium">
            {heroData.subtitle}
          </p>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-fade-in-up">
            {heroData.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-3 bg-card/50 backdrop-blur-sm rounded-lg p-4">
                <div>
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA avec effets 3D avancés */}
          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 animate-fade-in-up justify-center lg:justify-start max-w-full">
            <button
              onClick={scrollToCatalog}
              className={cn(
                'group relative inline-flex items-center justify-center space-x-2 px-6 sm:px-8 py-4 rounded-lg font-semibold text-base sm:text-lg w-full sm:w-auto',
                'bg-gradient-to-r from-primary via-secondary to-primary bg-size-200 bg-pos-0 hover:bg-pos-100',
                'text-primary-foreground transform-gpu',
                'hover:shadow-2xl hover:shadow-primary/25 hover:scale-105 hover:-translate-y-1',
                'transition-all duration-500 ease-out',
                'animate-pulse-soft',
                'before:absolute before:inset-0 before:rounded-lg before:bg-gradient-to-r before:from-primary/20 before:to-secondary/20 before:opacity-0 hover:before:opacity-100 before:transition-opacity before:duration-300'
              )}
            >
              <span className="relative z-10">Découvrir le Catalogue</span>
              <ArrowRight className="h-5 w-5 relative z-10 group-hover:translate-x-1 transition-transform duration-300" />
              <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/30 to-secondary/30 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Éléments décoratifs flottants 3D améliorés */}
      <div className="absolute top-20 right-4 sm:right-20 w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-primary/30 to-primary/10 rounded-full animate-float hidden md:block shadow-2xl transform rotate-12 hover:rotate-45 transition-all duration-1000 hover:scale-110 hover:shadow-primary/30" />
      <div className="absolute bottom-40 left-4 sm:left-10 w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-secondary/30 to-secondary/10 rounded-full animate-float shadow-xl transform -rotate-12 hover:rotate-0 transition-all duration-1000 hover:scale-110 hover:shadow-secondary/30" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 right-4 sm:right-10 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-accent/30 to-accent/10 rounded-full animate-float shadow-lg transform rotate-45 hover:rotate-90 transition-all duration-1000 hover:scale-110 hover:shadow-accent/30" style={{ animationDelay: '2s' }} />

      {/* Particules flottantes améliorées */}
      <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/50 rounded-full animate-float opacity-70 hidden sm:block hover:opacity-100 transition-opacity" style={{ animationDelay: '0.5s', animationDuration: '4s' }} />
      <div className="absolute top-3/4 right-1/4 w-3 h-3 bg-secondary/40 rounded-full animate-float opacity-60 hidden sm:block hover:opacity-100 transition-opacity" style={{ animationDelay: '2.5s', animationDuration: '5s' }} />
      <div className="absolute top-1/2 left-1/3 w-1.5 h-1.5 bg-accent/60 rounded-full animate-float opacity-80 hidden sm:block hover:opacity-100 transition-opacity" style={{ animationDelay: '1.5s', animationDuration: '3.5s' }} />
      <div className="absolute bottom-1/4 right-1/3 w-2.5 h-2.5 bg-primary/40 rounded-full animate-float opacity-50 hidden sm:block hover:opacity-100 transition-opacity" style={{ animationDelay: '3.5s', animationDuration: '4.5s' }} />

      {/* Formes géométriques 3D améliorées */}
      <div className="absolute top-32 left-4 sm:left-20 w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-primary/25 to-secondary/15 transform rotate-45 animate-float shadow-lg hidden sm:block hover:rotate-90 transition-transform duration-1000" style={{ animationDelay: '1.2s' }} />
      <div className="absolute bottom-32 right-4 sm:right-32 w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-accent/30 to-primary/20 rounded-full animate-float shadow-md hidden sm:block hover:scale-125 transition-transform duration-1000" style={{ animationDelay: '2.8s' }} />
      <div className="absolute top-2/3 left-4 sm:left-16 w-3 h-3 sm:w-4 sm:h-4 bg-gradient-to-br from-secondary/35 to-accent/25 transform rotate-12 animate-float shadow-sm hidden sm:block hover:rotate-180 transition-transform duration-1000" style={{ animationDelay: '0.8s' }} />

      {/* Nouveaux éléments décoratifs */}
      <div className="absolute top-1/3 right-1/3 w-4 h-4 bg-gradient-to-br from-primary/20 to-transparent transform rotate-45 animate-float opacity-60 hidden lg:block" style={{ animationDelay: '3.2s', animationDuration: '6s' }} />
      <div className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-gradient-to-br from-secondary/25 to-transparent rounded-full animate-float opacity-50 hidden lg:block" style={{ animationDelay: '4.1s', animationDuration: '5.5s' }} />
    </section>
  );
}