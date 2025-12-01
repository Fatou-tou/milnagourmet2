import React, { useState, useEffect } from 'react';
import { Clock, MapPin } from 'lucide-react';
import { contactMilnaWhatsApp, callMilna } from '@/services/whatsapp';
import { useStoreHours } from '@/hooks/useStoreHours';
import { cn } from '@/lib/utils';
import  {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import { faWhatsapp, faTiktok, faFacebook, faTwitter, faInstagram } from '@fortawesome/free-brands-svg-icons';
import { faPhone } from '@fortawesome/free-solid-svg-icons';
import { api } from '@/services/api';
import { ContactSectionData } from '@/types';

export function ContactSection() {
  const storeStatus = useStoreHours();
  const [contactData, setContactData] = useState<ContactSectionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContactData = async () => {
      try {
        const data = await api.getContactSectionData();
        setContactData(data.data as ContactSectionData);
      } catch (error) {
        console.error('Erreur lors du chargement des données de contact:', error);
        setContactData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchContactData();
  }, []);

  if (loading || !contactData) {
    return (
      <section id="contact" className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-300 rounded w-64 mx-auto mb-4"></div>
              <div className="h-4 bg-gray-300 rounded w-96 mx-auto"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const contactMethods: Array<{
    faIcon?: typeof faWhatsapp;
    title: string;
    description: string;
    action: () => Promise<void>;
    primary: boolean;
  }> = contactData.methods.map(method => {
    const isPrimary = method.primary || method.title.toLowerCase().includes('whatsapp');
    let faIcon: typeof faWhatsapp | undefined;
    if (method.title.toLowerCase().includes('whatsapp')) {
      faIcon = faWhatsapp;
    } else if (method.title.toLowerCase().includes('appeler')) {
      faIcon = faPhone;
    }
    return {
      faIcon,
      title: method.title,
      description: method.description,
      action: method.title.toLowerCase().includes('whatsapp')
        ? async () => await contactMilnaWhatsApp('Bonjour Milna Gourmet ! Je souhaiterais passer une commande.')
        : async () => await callMilna(),
      primary: isPrimary
    };
  });

  const socialLinks: Array<{
    name: string;
    handle: string;
    url: string;
    faIcon?: typeof faTiktok;
  }> = contactData.socialLinks.map(link => {
    let faIcon: typeof faTiktok | undefined;
    switch (link.name.toLowerCase()) {
      case 'instagram':
        faIcon = faInstagram;
        break;
      case 'tiktok':
        faIcon = faTiktok;
        break;
      case 'facebook':
        faIcon = faFacebook;
        break;
      case 'twitter':
        faIcon = faTwitter;
        break;
    }
    return {
      ...link,
      faIcon: faIcon
    };
  });

  const storeHours = contactData.storeHours;

  return (
    <section id="contact" className="py-20">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              {contactData.title}
            </span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {contactData.description}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Méthodes de contact */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-semibold mb-6">Nous Contacter</h3>
            <div className="space-y-4">
              {contactMethods.map((method, index) => (
                <button
                  key={method.title}
                  onClick={method.action}
                  className={cn(
                    'w-full p-4 rounded-xl border border-border transition-all duration-300',
                    'hover-lift flex items-center space-x-4',
                    method.primary 
                      ? 'bg-gradient-primary text-primary-foreground hover:shadow-glow' 
                      : 'bg-card text-foreground hover:bg-primary/5'
                  )}
                >
                  <div className={cn(
                    'w-12 h-12 rounded-lg flex items-center justify-center',
                    method.primary
                      ? 'bg-primary-foreground/20'
                      : 'bg-primary/10'
                  )}>
                    {method.faIcon && <FontAwesomeIcon icon={method.faIcon} className={cn(
                        'h-6 w-6',
                        method.primary ? 'text-primary-foreground' : 'text-primary'
                      )} />}
                  </div>
                  <div className="text-left">
                    <div className="font-semibold">{method.title}</div>
                    <div className={cn(
                      'text-sm',
                      method.primary ? 'text-primary-foreground/80' : 'text-muted-foreground'
                    )}>
                      {method.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Horaires et statut */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-semibold mb-6">Horaires d'Ouverture</h3>
            
            {/* Statut actuel */}
            <div className={cn(
              'p-4 rounded-xl mb-6 border border-border',
              storeStatus.isOpen 
                ? 'bg-gradient-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            )}>
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="h-5 w-5" />
                <span className="font-semibold">
                  {storeStatus.isOpen ? 'Ouvert Maintenant' : 'Fermé'}
                </span>
              </div>
              <p className="text-sm opacity-90">{storeStatus.nextChange}</p>
            </div>

            {/* Horaires détaillés */}
            <div className="space-y-3">
              {storeHours.map((schedule) => (
                <div key={schedule.day} className="flex justify-between items-center py-2 border-b border-border last:border-b-0">
                  <span className="font-medium text-foreground">{schedule.day}</span>
                  <span className="text-muted-foreground">{schedule.hours}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Réseaux sociaux et localisation */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-semibold mb-6">Suivez-Nous</h3>
            
            {/* Réseaux sociaux */}
            <div className="space-y-4 mb-8">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-4 p-4 bg-card rounded-xl border border-border hover-lift transition-all duration-300"
                >
                  <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                    {social.faIcon && <FontAwesomeIcon icon={social.faIcon} className="h-6 w-6 text-primary-foreground" />}
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{social.name}</div>
                    <div className="text-sm text-muted-foreground">{social.handle}</div>
                  </div>
                </a>
              ))}
            </div>

            {/* Localisation */}
            <a href="https://urlr.me/RVykJH" target="_blank" rel="noopener noreferrer">
            <div className="p-4 bg-gradient-card rounded-xl border border-border">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-primary mt-1" />
                <div>
                  <h4 className="font-semibold text-foreground mb-1">Notre Adresse</h4>
                  <p className="text-muted-foreground text-sm">
                    {contactData.address}<br />
                    <span className="text-xs">Livraison dans toute la région</span>
                  </p>
                </div>
              </div>
            </div></a>
          </div>
        </div>
      </div>
    </section>
  );
}