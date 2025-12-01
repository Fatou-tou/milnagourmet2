import { CartItem, Cart, User, CustomerInfo, Product, DeliveryZone, ContactInfo } from '@/types';
import { api } from '@/services/api';

// Cache pour les informations de contact
let contactInfoCache: { whatsapp?: string; phone?: string } | null = null;

async function getContactInfo() {
  if (!contactInfoCache) {
    try {
      const contactResponse = await api.getContactInfo();
      const contact = contactResponse.data as ContactInfo;
      contactInfoCache = {
        whatsapp: contact?.whatsapp || '+24106610304',
        phone: contact?.phone || '+24106610304'
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de contact:', error);
      // Valeurs de fallback
      contactInfoCache = {
        whatsapp: '+24106610304',
        phone: '+24106610304'
      };
    }
  }
  return contactInfoCache;
}

 export async function sendOrderToWhatsApp(items: CartItem[], total: number, customerInfo: CustomerInfo, deliveryZone?: DeliveryZone) {
   const contactInfo = await getContactInfo();
   const whatsappNumber = contactInfo.whatsapp || '+24106610304';

   let message = `Bonjour Milna Gourmet 👋, je souhaite commander :\n\n`;
   items.forEach((item) => {
     const qty = item.quantity;
     const isCreation = !!item.customCreation;
     if (isCreation && item.customCreation) {
       const fruits = (item.customCreation.selectedFruits || []).join(', ');
       const sauces = (item.customCreation.selectedSauces || []).join(', ');
       const detailsParts: string[] = [];
       if (fruits) detailsParts.push(`fruit : ${fruits}`);
       if (sauces) detailsParts.push(`sauce : ${sauces}`);
       const details = detailsParts.length ? ` (${detailsParts.join(', ')})` : '';
       message += `${qty} Création${details}\n`;
     } else {
       const name = item.name;
       const details = item.description ? ` (${item.description})` : '';
       message += `${qty} ${name}${details}\n`;
     }
   });
   const totalQuantity = items.reduce((sum, it) => sum + (it.quantity || 0), 0);
   message += `Nombre d'articles : ${totalQuantity}\n`;
   message += `Sous-total : ${items.reduce((sum, item) => sum + (item.price * item.quantity), 0)} FCFA`;
   if (deliveryZone && deliveryZone.deliveryFee > 0) {
     message += `\nFrais de livraison : ${deliveryZone.deliveryFee} FCFA`;
   }
   message += `\nTotal : ${total} FCFA`;
   message += `\n\n`;
   message += `Nom : ${customerInfo.name}`;
   message += `\nTéléphone : ${customerInfo.phone}`;
   if (deliveryZone) {
     message += `\nZone de livraison : ${deliveryZone.name}`;
     if (deliveryZone.estimatedTime) {
       message += `\nTemps de livraison estimé : ${deliveryZone.estimatedTime}`;
     }
   }
   message += `\nDate : ${new Date().toLocaleDateString('fr-FR')}`;
   message += `\nHeure : ${new Date().toLocaleTimeString('fr-FR')}`;

   const encodedMessage = encodeURIComponent(message);
   const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
   window.open(whatsappUrl, '_blank');
 }

// Version améliorée pour le panier avec enregistrement dans l'API
export async function sendCartOrderToWhatsApp(cart: Cart, user?: User | null): Promise<void> {
  // Créer la commande dans l'API
  const orderData = {
    id: Date.now().toString(),
    customer: user ? {
      id: user.id,
      name: user.name,
      phone: user.phone,
      email: user.email
    } : null,
    items: cart.items.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description,
      price: item.price,
      quantity: item.quantity,
      image: item.image
    })),
    total: user ? cart.totalWithDelivery || cart.total : cart.total,
    deliveryFee: user ? cart.deliveryFee || 0 : 0,
    status: 'pending',
    date: new Date().toISOString(),
    notes: ''
  };

  // Enregistrer la commande dans l'API
  const savedOrder = await api.createOrder(orderData);

  // Si l'utilisateur est connecté, ajouter la commande à son historique local
  if (user) {
    addOrderToUserHistory(user, cart);
  }

  // Ouvrir WhatsApp pour notifier le propriétaire
  let message = `Bonjour Milna Gourmet 👋, je souhaite commander :\n\n`;
  cart.items.forEach((item) => {
    const qty = item.quantity;
    const isCreation = !!item.customCreation;
    if (isCreation && item.customCreation) {
      const fruits = (item.customCreation.selectedFruits || []).join(', ');
      const sauces = (item.customCreation.selectedSauces || []).join(', ');
      const detailsParts: string[] = [];
      if (fruits) detailsParts.push(`fruit : ${fruits}`);
      if (sauces) detailsParts.push(`sauce : ${sauces}`);
      const details = detailsParts.length ? ` (${detailsParts.join(', ')})` : '';
      message += `${qty} Création${details}\n`;
    } else {
      const name = item.name;
      const details = item.description ? ` (${item.description})` : '';
      message += `${qty} ${name}${details}\n`;
    }
  });
  const totalQuantityCart = cart.items.reduce((sum, it) => sum + (it.quantity || 0), 0);
  message += `Nombre d'articles : ${totalQuantityCart}\n`;
  message += `Sous-total : ${cart.total} FCFA`;
  if (user && cart.deliveryFee > 0) {
    message += `\nFrais de livraison : ${cart.deliveryFee} FCFA`;
  }
  message += `\nTotal : ${user ? cart.totalWithDelivery || cart.total : cart.total} FCFA`;
  message += `\n\n`;
  const customerName = user?.name || 'À confirmer';
  const customerPhone = user?.phone || 'À confirmer';

  // Get delivery zone name if user has deliveryZoneId
  let deliveryZoneName = 'À confirmer';
  if (user?.deliveryZoneId) {
    try {
      const { deliveryZoneService } = await import('@/services/deliveryZone');
      const zone = await deliveryZoneService.getDeliveryZoneById(user.deliveryZoneId);
      deliveryZoneName = zone.name;
    } catch (error) {
      console.error('Erreur lors de la récupération de la zone de livraison:', error);
    }
  }

  message += `Nom : ${customerName}`;
  message += `\nTéléphone : ${customerPhone}`;
  message += `\nZone de livraison : ${deliveryZoneName}`;
  message += `\nDate : ${new Date().toLocaleDateString('fr-FR')}`;
  message += `\nHeure : ${new Date().toLocaleTimeString('fr-FR')}`;

  const contactInfo = await getContactInfo();
  const whatsappNumber = contactInfo?.whatsapp || '+24106610304';

  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

  window.open(whatsappUrl, '_blank');
}

// Fonction pour ajouter une commande à l'historique de l'utilisateur
function addOrderToUserHistory(user: User, cart: Cart) {
  const order = {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    items: cart.items.map(item => ({
      name: item.name,
      quantity: item.quantity,
      price: item.price
    })),
    total: cart.total,
    status: 'pending' as const
  };

  // Mettre à jour l'utilisateur dans localStorage
  const existingUsers = JSON.parse(localStorage.getItem('milna-users') || '[]');
  const userIndex = existingUsers.findIndex((u: User) => u.id === user.id);
  
  if (userIndex !== -1) {
    if (!existingUsers[userIndex].orders) {
      existingUsers[userIndex].orders = [];
    }
    existingUsers[userIndex].orders.unshift(order); // Ajouter en premier
    localStorage.setItem('milna-users', JSON.stringify(existingUsers));
    
    // Mettre à jour l'utilisateur connecté
    const currentUser = JSON.parse(localStorage.getItem('milna-user') || 'null');
    if (currentUser && currentUser.id === user.id) {
      currentUser.orders = existingUsers[userIndex].orders;
      localStorage.setItem('milna-user', JSON.stringify(currentUser));
    }
  }
}

export function shareProductOnWhatsApp(product: Product) {
  const message = `🍯 *${product.name}* - Milna Gourmet\n\n` +
                 `💰 Prix: ${product.price} F\n` +
                 `📝 ${product.description}\n\n` +
                 `🛍️ Commandez maintenant chez Milna Gourmet - Le Salon du Yaourt !\n` +
                 `📞 Contactez-nous sur WhatsApp`;
  
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;
  
  window.open(whatsappUrl, '_blank');
}

export async function contactMilnaWhatsApp(message: string = '') {
  const contactInfo = await getContactInfo();
  const whatsappNumber = contactInfo.whatsapp || '+24106610304';

  const defaultMessage = message || 'Bonjour Milna Gourmet ! J\'aimerais avoir plus d\'informations sur vos produits.';
  const encodedMessage = encodeURIComponent(defaultMessage);
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;

  window.open(whatsappUrl, '_blank');
}

export async function callMilna() {
  const contactInfo = await getContactInfo();
  const phoneNumber = contactInfo.phone || '+24106610304';
  window.location.href = `tel:${phoneNumber}`;
}