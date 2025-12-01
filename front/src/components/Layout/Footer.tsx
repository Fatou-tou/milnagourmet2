import React, { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, Facebook, Instagram, Twitter } from 'lucide-react';
import { api } from '@/services/api';
import { ContactInfo, SocialMedia } from '@/types';
import { cn } from '@/lib/utils';

export function Footer() {
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [socialMedia, setSocialMedia] = useState<SocialMedia | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFooterData = async () => {
      try {
        const [contact, social] = await Promise.all([
          api.getContactInfo(),
          api.getSocialMedia()
        ]);
        setContactInfo(contact.data ?? null);
        setSocialMedia(social.data ?? null);
      } catch (error) {
        console.error('Erreur lors du chargement des données du footer:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFooterData();
  }, []);

  if (loading) {
    return (
      <footer className="bg-muted/50 border-t border-border">
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="space-y-4">
                <div className="h-6 bg-gray-300 rounded w-32"></div>
                <div className="h-4 bg-gray-300 rounded w-48"></div>
                <div className="h-4 bg-gray-300 rounded w-40"></div>
              </div>
              <div className="space-y-4">
                <div className="h-6 bg-gray-300 rounded w-24"></div>
                <div className="h-4 bg-gray-300 rounded w-36"></div>
                <div className="h-4 bg-gray-300 rounded w-32"></div>
              </div>
              <div className="space-y-4">
                <div className="h-6 bg-gray-300 rounded w-28"></div>
                <div className="h-4 bg-gray-300 rounded w-44"></div>
                <div className="h-4 bg-gray-300 rounded w-38"></div>
              </div>
              <div className="space-y-4">
                <div className="h-6 bg-gray-300 rounded w-20"></div>
                <div className="h-4 bg-gray-300 rounded w-30"></div>
                <div className="h-4 bg-gray-300 rounded w-26"></div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="bg-muted/50 border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Informations de contact */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Contact</h3>
            <div className="space-y-3">
              {contactInfo?.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="h-4 w-4 text-primary" />
                  <a
                    href={`tel:${contactInfo.phone}`}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {contactInfo.phone}
                  </a>
                </div>
              )}
              {contactInfo?.email && (
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-primary" />
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="text-muted-foreground hover:text-primary transition-colors"
                  >
                    {contactInfo.email}
                  </a>
                </div>
              )}
              {contactInfo?.address && (
                <div className="flex items-start space-x-3">
                  <MapPin className="h-4 w-4 text-primary mt-0.5" />
                  <span className="text-muted-foreground text-sm">
                    {contactInfo.address}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Horaires d'ouverture */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Horaires</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-3">
                <Clock className="h-4 w-4 text-primary" />
                <div className="text-muted-foreground text-sm">
                  {contactInfo?.hours ? (
                    <>
                      <div>Lundi - Vendredi: {contactInfo.hours.monday?.open} - {contactInfo.hours.monday?.close}</div>
                      <div>Samedi: {contactInfo.hours.saturday?.open} - {contactInfo.hours.saturday?.close}</div>
                      <div>Dimanche: {contactInfo.hours.sunday?.closed ? 'Fermé' : `${contactInfo.hours.sunday?.open} - ${contactInfo.hours.sunday?.close}`}</div>
                    </>
                  ) : (
                    <>
                      <div>Lundi - Vendredi: 08:00 - 20:00</div>
                      <div>Samedi: 09:00 - 18:00</div>
                      <div>Dimanche: Fermé</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Réseaux sociaux */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Suivez-nous</h3>
            <div className="flex space-x-4">
              {socialMedia?.instagram && (
                <a
                  href={socialMedia.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Instagram className="h-5 w-5" />
                </a>
              )}
              {socialMedia?.facebook && (
                <a
                  href={socialMedia.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Facebook className="h-5 w-5" />
                </a>
              )}
              {socialMedia?.twitter && (
                <a
                  href={socialMedia.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Twitter className="h-5 w-5" />
                </a>
              )}
            </div>
          </div>

          {/* Informations légales */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Informations</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <a href="#" className="block hover:text-primary transition-colors">
                Politique de confidentialité
              </a>
              <a href="#" className="block hover:text-primary transition-colors">
                Conditions d'utilisation
              </a>
              <a href="#" className="block hover:text-primary transition-colors">
                Mentions légales
              </a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-border mt-8 pt-8 text-center">
          <p className="text-muted-foreground text-sm">
            © 2024 Milna Gourmet. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
}