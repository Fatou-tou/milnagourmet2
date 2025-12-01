import React, { useState, useEffect } from 'react';
import { Star, Quote, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { api } from '@/services/api';
import { Testimonial } from '@/types';
import { AddTestimonialModal } from './AddTestimonialModal';

export function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadTestimonials = async () => {
    try {
      console.log('Chargement des témoignages depuis l\'API...');
      setLoading(true);

      const data = await api.getTestimonials();
      setTestimonials(data.data as Testimonial[]);

      console.log('Témoignages chargés depuis l\'API');
    } catch (error) {
      console.error('Erreur lors du chargement des témoignages:', error);
      setTestimonials([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  if (loading) {
    return (
      <section id="testimonials" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Chargement des témoignages...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section id="testimonials" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              <span className="text-foreground">Ce que disent nos </span>
              <span className="bg-gradient-primary bg-clip-text text-transparent">Clients</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Découvrez les avis authentiques de nos clients satisfaits qui font confiance
              à Milna Gourmet pour leurs moments gourmands.
            </p>
          </div>

          {/* Grille de témoignages */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((testimonial, index) => (
              <div
                key={testimonial.id}
                className={cn(
                  'bg-card rounded-xl p-6 border border-border',
                  'hover-lift transition-all duration-300 animate-fade-in-up',
                  'relative'
                )}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Quote icon */}
                <Quote className="absolute top-4 right-4 h-8 w-8 text-primary/20" />

                {/* Rating */}
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>

                {/* Comment */}
                <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-4" style={{ maxHeight: '4.5rem' }}>
                  "{testimonial.comment}"
                </p>

                {/* Author */}
                <div className="flex items-center space-x-3 pt-4 border-t border-border">
                  {testimonial.avatar ? (
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground font-semibold text-sm">
                        {testimonial.name.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div>
                    <div className="font-semibold text-foreground text-sm">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.location}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add testimonial button */}
          <div className="text-center mt-12">
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center space-x-2 bg-primary text-primary-foreground px-6 py-3 rounded-full hover:bg-primary/90 transition-colors shadow-lg hover:shadow-xl"
            >
              <Plus className="h-5 w-5" />
              <span className="font-medium">Soumettre un témoignage</span>
            </button>
          </div>
        </div>
      </section>

      {/* Add Testimonial Modal */}
      <AddTestimonialModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={loadTestimonials}
      />
    </>
  );
}