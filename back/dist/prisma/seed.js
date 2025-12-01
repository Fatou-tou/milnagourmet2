import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
const prisma = new PrismaClient();
async function main() {
    console.log('🌱 Début du seeding de la base de données...');
    // Données de seeding intégrées
    const data = {
        "products": [
            {
                "id": "cremeux-nature",
                "name": "Gourmet Nature",
                "category": "cremeux",
                "price": 450,
                "description": "Yaourt crémeux nature, préparé avec des ingrédients frais et naturels. Parfait pour un petit-déjeuner sain ou une collation légère.",
                "image": "/src/assets/yogurt-nature.jpg",
                "available": false,
                "archived": false
            },
            {
                "id": "cremeux-simple",
                "name": "Gourmet Simple",
                "category": "cremeux",
                "price": 600,
                "description": "Yaourt crémeux avec une pointe de douceur, idéal pour accompagner vos moments gourmands.",
                "image": "/src/assets/yogurt-nature.jpg",
                "available": true,
                "archived": false
            },
            {
                "id": "cremeux-cereales",
                "name": "Gourmet Céréales",
                "category": "cremeux",
                "price": 1000,
                "description": "Yaourt crémeux agrémenté de délicieuses céréales croquantes pour plus de texture et de saveur.",
                "image": "/src/assets/yogurt-nature.jpg",
                "available": true
            },
            {
                "id": "liquide-vanille",
                "name": "Gourmet Vanille",
                "category": "liquide",
                "price": 2000,
                "description": "Yaourt liquide onctueux parfumé à la vanille naturelle. Une explosion de saveurs douces et crémeuses.",
                "image": "/src/assets/yogurt-liquid.jpg",
                "available": true
            },
            {
                "id": "liquide-bissap",
                "name": "Gourmet Bissap",
                "category": "liquide",
                "price": 2500,
                "description": "Yaourt liquide au bissap (hibiscus), une fusion unique entre tradition sénégalaise et gourmandise moderne.",
                "image": "/src/assets/yogurt-liquid.jpg",
                "available": true,
                "archived": false
            },
            {
                "id": "liquide-couscous",
                "name": "Gourmet Couscous",
                "category": "liquide",
                "price": 2500,
                "description": "Yaourt liquide inspiré des saveurs traditionnelles du couscous, pour une expérience gustative authentique.",
                "image": "/src/assets/yogurt-liquid.jpg",
                "available": true
            },
            {
                "id": "liquide-coco",
                "name": "Gourmet Coco",
                "category": "liquide",
                "price": 2500,
                "description": "Yaourt liquide à la noix de coco fraîche, transportez-vous sous les tropiques à chaque gorgée.",
                "image": "/src/assets/yogurt-liquid.jpg",
                "available": true
            },
            {
                "id": "cremeux-chocolat",
                "name": "Gourmet Chocolat",
                "category": "cremeux",
                "price": 1200,
                "description": "Yaourt crémeux au chocolat noir intense, pour les amateurs de saveurs riches.",
                "image": "/src/assets/yogurt-nature.jpg",
                "available": false,
                "archived": false,
                "promotion": {
                    "active": true,
                    "discountType": "percentage",
                    "discountValue": 15,
                    "startDate": "2024-01-01",
                    "endDate": "2024-12-31"
                }
            },
            {
                "id": "liquide-mangue",
                "name": "Gourmet Mangue",
                "category": "liquide",
                "price": 2800,
                "description": "Yaourt liquide à la mangue fraîche du Gabon, explosion de saveurs exotiques.",
                "image": "/src/assets/yogurt-liquid.jpg",
                "available": true,
                "archived": false
            }
        ],
        "creationSizes": [
            {
                "name": "moyen",
                "price": 2500,
                "fruits": 1,
                "sauces": 1,
                "cereales": true
            },
            {
                "name": "maxi",
                "price": 3500,
                "fruits": 2,
                "sauces": 2,
                "cereales": true
            }
        ],
        "creationOptions": {
            "fruits": [
                "Fraise",
                "Banane",
                "Mangue",
                "Ananas",
                "Kiwi",
                "Passion",
                "Pomme",
                "Poire",
                "Raisin",
                "Orange",
                "Citron",
                "Myrtille"
            ],
            "sauces": [
                "Caramel",
                "Chocolat",
                "Miel",
                "Confiture de fraise",
                "Confiture d'abricot",
                "Nutella",
                "Sirop d'érable",
                "Coulis de fruits"
            ],
            "cereales": [
                "Granola",
                "Flocons d'avoine",
                "Céréales au miel",
                "Muesli",
                "Pépites de chocolat",
                "Noix concassées",
                "Amandes effilées"
            ]
        },
        "testimonials": [
            {
                "id": 1,
                "name": "Fatou Diop",
                "location": "Dakar",
                "rating": 5,
                "comment": "Les meilleurs yaourts de Dakar ! La qualité est exceptionnelle et les saveurs sont uniques. Je recommande vivement Milna Gourmet.",
                "avatar": "/src/assets/milna-owner.jpg",
                "date": "2024-01-15"
            },
            {
                "id": 2,
                "name": "Mamadou Sow",
                "location": "Libreville",
                "rating": 5,
                "comment": "Service impeccable et produits d'une fraîcheur remarquable. Le yaourt au bissap est une merveille !",
                "avatar": "/src/assets/milna-owner.jpg",
                "date": "2024-01-20"
            },
            {
                "id": 3,
                "name": "Aminata Ndiaye",
                "location": "Dakar",
                "rating": 5,
                "comment": "Milna Gourmet a révolutionné ma façon de consommer les yaourts. Crémeux, savoureux et fait maison. Bravo !",
                "avatar": "/src/assets/milna-owner.jpg",
                "date": "2024-01-25"
            }
        ],
        "contact": {
            "address": "123 Avenue de la Gourmandise, Dakar, Sénégal",
            "phone": "+221 77 123 45 67",
            "email": "contact@milnagourmet.sn",
            "whatsapp": "+24106610304",
            "hours": {
                "monday": {
                    "open": "08:00",
                    "close": "20:00",
                    "closed": false
                },
                "tuesday": {
                    "open": "08:00",
                    "close": "20:00",
                    "closed": false
                },
                "wednesday": {
                    "open": "08:00",
                    "close": "20:00",
                    "closed": false
                },
                "thursday": {
                    "open": "08:00",
                    "close": "20:00",
                    "closed": false
                },
                "friday": {
                    "open": "08:00",
                    "close": "20:00",
                    "closed": false
                },
                "saturday": {
                    "open": "09:00",
                    "close": "18:00",
                    "closed": false
                },
                "sunday": {
                    "open": "10:00",
                    "close": "16:00",
                    "closed": false
                }
            }
        },
        "socialMedia": {
            "facebook": "https://facebook.com/milnagourmet",
            "instagram": "https://instagram.com/milnagourmet",
            "twitter": "https://twitter.com/milnagourmet",
            "tiktok": "https://tiktok.com/@milnagourmet",
            "whatsapp": "https://wa.me/24106610304"
        },
        "branding": {
            "logo": "/src/assets/milna-logo.png",
            "slogan": "Le Salon du Yaourt - Yaourts Gourmets Faits Maison",
            "tagline": "Découvrez l'excellence du yaourt artisanal"
        },
        "users": [
            {
                "id": "admin-001",
                "name": "Milna Gourmet Admin",
                "phone": "+24106610304",
                "address": "123 Avenue de la Gourmandise, Dakar, Sénégal",
                "role": "admin",
                "password": "admin123",
                "createdAt": "2024-01-01T00:00:00.000Z",
                "orders": []
            },
            {
                "id": "user-001",
                "name": "Fatou Diop",
                "phone": "+221771234567",
                "address": "Dakar, Sénégal",
                "role": "client",
                "password": "password1",
                "createdAt": "2024-01-10T00:00:00.000Z",
                "orders": [
                    "order-001"
                ],
                "blocked": true
            },
            {
                "id": "user-002",
                "name": "Mamadou Sow",
                "phone": "+24106123456",
                "address": "Libreville, Gabon",
                "role": "client",
                "password": "password2",
                "createdAt": "2024-01-12T00:00:00.000Z",
                "orders": [
                    "order-002"
                ]
            },
            {
                "id": "user-003",
                "name": "Aminata Ndiaye",
                "phone": "+221769876543",
                "address": "Dakar, Sénégal",
                "role": "client",
                "password": "password3",
                "createdAt": "2024-01-08T00:00:00.000Z",
                "orders": [
                    "order-003"
                ],
                "blocked": false
            },
            {
                "id": "user-004",
                "name": "Pierre Dubois",
                "phone": "+24106789012",
                "address": "Libreville, Gabon",
                "role": "client",
                "password": "password4",
                "createdAt": "2024-01-05T00:00:00.000Z",
                "orders": [
                    "order-004"
                ]
            },
            {
                "id": "user-005",
                "name": "Marie Claire",
                "phone": "+221765432109",
                "address": "Dakar, Sénégal",
                "role": "client",
                "password": "password5",
                "createdAt": "2024-01-03T00:00:00.000Z",
                "orders": [
                    "order-005"
                ]
            },
            {
                "id": "user-006",
                "name": "Jean Dupont",
                "phone": "+221712345678",
                "address": "Dakar, Sénégal",
                "role": "client",
                "password": "password6",
                "createdAt": "2024-01-05T00:00:00.000Z",
                "orders": [],
                "blocked": true
            }
        ],
        "deliveryZones": [
            {
                "id": "1",
                "name": "Centre-ville Dakar",
                "areas": ["Plateau", "Mermoz", "Sicap-Liberté", "Kermel"],
                "deliveryFee": 1000,
                "estimatedTime": "20-30 min",
                "active": true
            },
            {
                "id": "2",
                "name": "Almadies",
                "areas": ["Almadies", "Ouakam", "Ngor", "Yoff"],
                "deliveryFee": 1500,
                "estimatedTime": "25-40 min",
                "active": true
            },
            {
                "id": "3",
                "name": "Parcelles Assainies",
                "areas": ["Parcelles Assainies", "Cité Keur Gorgui", "Grand Dakar"],
                "deliveryFee": 1200,
                "estimatedTime": "30-45 min",
                "active": true
            },
            {
                "id": "4",
                "name": "Libreville Centre",
                "areas": ["Centre-ville", "Bord de mer", "Mont-Bouët"],
                "deliveryFee": 2000,
                "estimatedTime": "45-60 min",
                "active": true
            }
        ],
        "deliveryPersons": [
            {
                "id": "1",
                "name": "Mamadou Diallo",
                "phone": "+221 77 123 45 67",
                "email": "mamadou.diallo@email.com",
                "vehicle": "Moto",
                "zones": ["1", "2"],
                "active": true,
                "rating": 4.8,
                "totalDeliveries": 245,
                "createdAt": "2024-01-15T08:00:00Z"
            },
            {
                "id": "2",
                "name": "Fatou Sow",
                "phone": "+221 76 987 65 43",
                "email": "fatou.sow@email.com",
                "vehicle": "Voiture",
                "zones": ["1"],
                "active": true,
                "rating": 4.9,
                "totalDeliveries": 189,
                "createdAt": "2024-02-20T09:00:00Z"
            },
            {
                "id": "3",
                "name": "Ibrahima Ndiaye",
                "phone": "+221 78 456 78 90",
                "email": "ibrahima.ndiaye@email.com",
                "vehicle": "Moto",
                "zones": ["2", "3"],
                "active": true,
                "rating": 4.7,
                "totalDeliveries": 156,
                "createdAt": "2024-03-10T10:00:00Z"
            },
            {
                "id": "4",
                "name": "Aissatou Faye",
                "phone": "+221 75 321 65 87",
                "email": "aissatou.faye@email.com",
                "vehicle": "Vélo",
                "zones": ["1", "3"],
                "active": false,
                "rating": 4.6,
                "totalDeliveries": 98,
                "createdAt": "2024-04-05T11:00:00Z"
            },
            {
                "id": "5",
                "name": "Jean-Pierre Mboumba",
                "phone": "+241 06 789 01 23",
                "email": "jean-pierre.mboumba@email.com",
                "vehicle": "Voiture",
                "zones": ["4"],
                "active": true,
                "rating": 4.5,
                "totalDeliveries": 67,
                "createdAt": "2024-05-12T12:00:00Z"
            }
        ],
        "promotions": [
            {
                "id": "promo-chocolat-15",
                "productId": "cremeux-chocolat",
                "active": true,
                "discountType": "percentage",
                "discountValue": 15,
                "startDate": "2024-01-01T00:00:00.000Z",
                "endDate": "2024-12-31T23:59:59.000Z"
            },
            {
                "id": "promo-bissap-500",
                "productId": "liquide-bissap",
                "active": true,
                "discountType": "amount",
                "discountValue": 500,
                "startDate": "2024-02-01T00:00:00.000Z",
                "endDate": "2024-02-28T23:59:59.000Z"
            },
            {
                "id": "promo-mangue-10",
                "productId": "liquide-mangue",
                "active": false,
                "discountType": "percentage",
                "discountValue": 10,
                "startDate": "2024-03-01T00:00:00.000Z",
                "endDate": "2024-03-31T23:59:59.000Z"
            }
        ],
        "orders": [
            {
                "id": "order-001",
                "userId": "user-001",
                "customerName": "Fatou Diop",
                "customerPhone": "+221771234567",
                "customerAddress": "Dakar, Sénégal",
                "status": "LIVREE",
                "totalAmount": 3450,
                "deliveryFee": 1000,
                "notes": "Sonner à l'interphone",
                "createdAt": "2024-01-15T10:30:00.000Z",
                "updatedAt": "2024-01-15T14:45:00.000Z",
                "deliveryZoneId": "1",
                "deliveryPersonId": "1",
                "items": [
                    {
                        "productId": "cremeux-simple",
                        "quantity": 2,
                        "price": 600
                    },
                    {
                        "productId": "liquide-vanille",
                        "quantity": 1,
                        "price": 2000
                    }
                ],
                "customCreations": []
            },
            {
                "id": "order-002",
                "userId": "user-002",
                "customerName": "Mamadou Sow",
                "customerPhone": "+24106123456",
                "customerAddress": "Libreville, Gabon",
                "status": "CONFIRMEE",
                "totalAmount": 6000,
                "deliveryFee": 2000,
                "notes": "Préférer livraison en journée",
                "createdAt": "2024-01-20T09:15:00.000Z",
                "updatedAt": "2024-01-20T09:30:00.000Z",
                "deliveryZoneId": "4",
                "deliveryPersonId": "5",
                "items": [
                    {
                        "productId": "liquide-bissap",
                        "quantity": 2,
                        "price": 2500
                    }
                ],
                "customCreations": [
                    {
                        "sizeId": "moyen",
                        "quantity": 1,
                        "price": 2500,
                        "fruits": ["Fraise", "Banane"],
                        "sauces": ["Caramel"],
                        "cereales": ["Granola"]
                    }
                ]
            },
            {
                "id": "order-003",
                "userId": "user-003",
                "customerName": "Aminata Ndiaye",
                "customerPhone": "+221769876543",
                "customerAddress": "Dakar, Sénégal",
                "status": "EN_PREPARATION",
                "totalAmount": 4700,
                "deliveryFee": 1200,
                "notes": "",
                "createdAt": "2024-01-25T16:20:00.000Z",
                "updatedAt": "2024-01-25T16:45:00.000Z",
                "deliveryZoneId": "3",
                "deliveryPersonId": "3",
                "items": [
                    {
                        "productId": "cremeux-cereales",
                        "quantity": 1,
                        "price": 1000
                    }
                ],
                "customCreations": [
                    {
                        "sizeId": "maxi",
                        "quantity": 1,
                        "price": 3500,
                        "fruits": ["Mangue", "Ananas"],
                        "sauces": ["Miel", "Chocolat"],
                        "cereales": ["Muesli"]
                    }
                ]
            },
            {
                "id": "order-004",
                "userId": "user-004",
                "customerName": "Pierre Dubois",
                "customerPhone": "+24106789012",
                "customerAddress": "Libreville, Gabon",
                "status": "EN_ATTENTE",
                "totalAmount": 2800,
                "deliveryFee": 2000,
                "notes": "Client VIP",
                "createdAt": "2024-01-28T11:00:00.000Z",
                "updatedAt": "2024-01-28T11:00:00.000Z",
                "deliveryZoneId": "4",
                "items": [
                    {
                        "productId": "liquide-mangue",
                        "quantity": 1,
                        "price": 2800
                    }
                ],
                "customCreations": []
            },
            {
                "id": "order-005",
                "userId": "user-005",
                "customerName": "Marie Claire",
                "customerPhone": "+221765432109",
                "customerAddress": "Dakar, Sénégal",
                "status": "ANNULEE",
                "totalAmount": 450,
                "deliveryFee": 1000,
                "notes": "Commande annulée par le client",
                "createdAt": "2024-01-30T08:30:00.000Z",
                "updatedAt": "2024-01-30T09:15:00.000Z",
                "deliveryZoneId": "1",
                "items": [
                    {
                        "productId": "cremeux-nature",
                        "quantity": 1,
                        "price": 450
                    }
                ],
                "customCreations": []
            }
        ],
        "hero": {
            "title": "Bienvenue à Milna Gourmet",
            "subtitle": "Votre Salon du Yaourt pour des gourmets délicieusement fait maison. Découvrez notre menu dans le catalogue et savourez l'excellence à chaque cuillerée.",
            "badge": "Le Salon du Yaourt Premium",
            "features": [
                {
                    "title": "100% Naturel",
                    "description": "Ingrédients frais et naturels"
                },
                {
                    "title": "Livraison Rapide",
                    "description": "Commande via WhatsApp"
                },
                {
                    "title": "Création Personnalisée",
                    "description": "Composez votre gourmet"
                }
            ]
        },
        "catalog": {
            "title": "Notre Catalogue",
            "description": "Découvrez notre sélection de yaourts gourmets, préparés avec amour et des ingrédients de qualité",
            "creationTitle": "Création Personnalisée",
            "creationDescription": "Composez votre yaourt gourmet selon vos envies ! Choisissez votre taille, vos fruits, vos sauces et vos céréales.",
            "creationButtonText": "Créer mon Gourmet",
            "emptyMessage": "Aucun produit trouvé",
            "emptySubMessage": "Essayez une autre catégorie ou revenez plus tard"
        },
        "navigation": [
            { "name": "Accueil", "href": "#home", "active": true, "order": 1 },
            { "name": "Catalogue", "href": "#catalog", "active": true, "order": 2 },
            { "name": "Témoignages", "href": "#testimonials", "active": true, "order": 3 },
            { "name": "Contact", "href": "#contact", "active": true, "order": 4 }
        ]
    };
    // 1. Créer les catégories de produits
    console.log('📦 Création des catégories de produits...');
    const categories = [
        { id: 1, nom: 'Crèmeux', description: 'Yaourts crémeux et onctueux', active: true },
        { id: 2, nom: 'Liquide', description: 'Yaourts liquides rafraîchissants', active: true },
        { id: 3, nom: 'Création', description: 'Créations personnalisées', active: true }
    ];
    for (const category of categories) {
        await prisma.categorieProduitItem.upsert({
            where: { id: category.id },
            update: { active: true },
            create: category
        });
    }
    // 2. Créer les produits
    console.log('🧀 Création des produits...');
    const productIdMap = {};
    for (const product of data.products) {
        const categoryMap = {
            'cremeux': 1,
            'liquide': 2,
            'creation': 3
        };
        const productId = parseInt(product.id.split('-')[1] || '0') || Math.floor(Math.random() * 1000);
        const createdProduct = await prisma.produit.upsert({
            where: { id: productId },
            update: {},
            create: {
                nom: product.name,
                categorie: product.category.toUpperCase(),
                categorieId: categoryMap[product.category],
                prix: product.price,
                description: product.description,
                image: product.image,
                disponible: product.available !== false,
                archive: product.archived === true
            }
        });
        productIdMap[product.id] = createdProduct.id;
    }
    // 3. Créer les tailles de création
    console.log('📏 Création des tailles de création...');
    for (const size of data.creationSizes) {
        await prisma.tailleCreation.upsert({
            where: { nom: size.name },
            update: {},
            create: {
                nom: size.name,
                prix: size.price,
                maxFruits: size.fruits,
                maxSauces: size.sauces,
                cerealesAutorise: size.cereales
            }
        });
    }
    // 4. Créer les ingrédients
    console.log('🍓 Création des fruits...');
    for (let i = 0; i < data.creationOptions.fruits.length; i++) {
        const fruitName = data.creationOptions.fruits[i];
        if (fruitName) {
            await prisma.fruit.upsert({
                where: { nom: fruitName },
                update: {},
                create: {
                    nom: fruitName,
                    ordreAffichage: i
                }
            });
        }
    }
    console.log('🍯 Création des sauces...');
    for (let i = 0; i < data.creationOptions.sauces.length; i++) {
        const sauceName = data.creationOptions.sauces[i];
        if (sauceName) {
            await prisma.sauce.upsert({
                where: { nom: sauceName },
                update: {},
                create: {
                    nom: sauceName,
                    ordreAffichage: i
                }
            });
        }
    }
    console.log('🌾 Création des céréales...');
    for (let i = 0; i < data.creationOptions.cereales.length; i++) {
        const cerealeName = data.creationOptions.cereales[i];
        if (cerealeName) {
            await prisma.cereale.upsert({
                where: { nom: cerealeName },
                update: {},
                create: {
                    nom: cerealeName,
                    ordreAffichage: i
                }
            });
        }
    }
    // 5. Créer les utilisateurs
    console.log('👥 Création des utilisateurs...');
    const userIdMap = {};
    const roleMap = {
        'admin': 'ADMIN',
        'client': 'CLIENT'
    };
    for (const user of data.users) {
        const userRole = roleMap[user.role] || 'CLIENT';
        // Hasher le mot de passe en clair
        const hashedPassword = await bcrypt.hash(user.password || 'defaultpassword', 10);
        const createdUser = await prisma.utilisateur.upsert({
            where: { telephone: user.phone },
            update: {},
            create: {
                nomComplet: user.name,
                telephone: user.phone,
                zoneLivraison: user.address || 'Dakar, Sénégal',
                password: hashedPassword,
                role: userRole,
                tokenVersion: 0
            }
        });
        userIdMap[user.id] = createdUser.id;
    }
    // 6. Créer les zones de livraison et quartiers
    console.log('🚚 Création des zones de livraison...');
    for (const zone of data.deliveryZones) {
        const createdZone = await prisma.zoneLivraison.upsert({
            where: { id: parseInt(zone.id) },
            update: {},
            create: {
                nom: zone.name,
                fraisLivraison: zone.deliveryFee,
                tempsEstime: zone.estimatedTime,
                active: zone.active
            }
        });
        // Créer les quartiers
        for (const area of zone.areas) {
            await prisma.quartier.upsert({
                where: { nom_zoneLivraisonId: { nom: area, zoneLivraisonId: createdZone.id } },
                update: {},
                create: {
                    nom: area,
                    zoneLivraisonId: createdZone.id
                }
            });
        }
    }
    // 7. Créer les livreurs
    console.log('🚴 Création des livreurs...');
    for (const deliveryPerson of data.deliveryPersons) {
        const livreur = await prisma.livreur.upsert({
            where: { email: deliveryPerson.email },
            update: {},
            create: {
                nom: deliveryPerson.name,
                telephone: deliveryPerson.phone,
                email: deliveryPerson.email,
                vehicule: deliveryPerson.vehicle,
                active: deliveryPerson.active,
                note: deliveryPerson.rating,
                totalLivraisons: deliveryPerson.totalDeliveries
            }
        });
        // Associer aux zones
        for (const zoneId of deliveryPerson.zones) {
            await prisma.livreur.update({
                where: { id: livreur.id },
                data: {
                    zones: {
                        connect: { id: parseInt(zoneId) }
                    }
                }
            });
        }
    }
    // 9. Créer les témoignages
    console.log('💬 Création des témoignages...');
    for (const testimonial of data.testimonials) {
        await prisma.temoinage.upsert({
            where: { id: testimonial.id },
            update: {},
            create: {
                nom: testimonial.name,
                lieu: testimonial.location,
                note: testimonial.rating,
                commentaire: testimonial.comment,
                avatar: testimonial.avatar,
                date: new Date(testimonial.date),
                active: true
            }
        });
    }
    // 10. Créer les informations de contact
    console.log('📞 Création des informations de contact...');
    const contact = await prisma.contact.upsert({
        where: { id: 1 },
        update: {},
        create: {
            adresse: data.contact.address,
            telephone: data.contact.phone,
            email: data.contact.email,
            whatsapp: data.contact.whatsapp
        }
    });
    // Horaires d'ouverture
    const dayMap = {
        monday: 'Lundi',
        tuesday: 'Mardi',
        wednesday: 'Mercredi',
        thursday: 'Jeudi',
        friday: 'Vendredi',
        saturday: 'Samedi',
        sunday: 'Dimanche'
    };
    for (const [day, hours] of Object.entries(data.contact.hours)) {
        const frenchDay = dayMap[day];
        if (!frenchDay)
            continue;
        await prisma.horaireOuverture.upsert({
            where: { contactId_jour: { contactId: contact.id, jour: frenchDay } },
            update: {},
            create: {
                contactId: contact.id,
                jour: frenchDay,
                ouverture: hours.open,
                fermeture: hours.close,
                ferme: hours.closed,
                ordre: Object.keys(dayMap).indexOf(day)
            }
        });
    }
    // 11. Créer les réseaux sociaux
    console.log('📱 Création des réseaux sociaux...');
    const socialMediaMap = {
        facebook: 'Facebook',
        instagram: 'Instagram',
        twitter: 'Twitter',
        tiktok: 'TikTok'
    };
    for (const [platform, url] of Object.entries(data.socialMedia)) {
        if (platform !== 'whatsapp') {
            await prisma.reseauSocial.upsert({
                where: { plateforme: socialMediaMap[platform] },
                update: {},
                create: {
                    plateforme: socialMediaMap[platform],
                    url: url,
                    active: true
                }
            });
        }
    }
    // 12. Créer les promotions
    console.log('🏷️ Création des promotions...');
    for (const promo of data.promotions) {
        const dbProductId = productIdMap[promo.productId];
        if (!dbProductId) {
            console.warn(`Produit ${promo.productId} non trouvé, skipping promotion`);
            continue;
        }
        const promoId = parseInt(promo.id.split('-')[2] || '0') || Math.floor(Math.random() * 1000);
        await prisma.promotion.upsert({
            where: { id: promoId },
            update: {},
            create: {
                produitId: dbProductId,
                active: promo.active,
                typeReduction: promo.discountType === 'percentage' ? 'POURCENTAGE' : 'MONTANT_FIXE',
                valeurReduction: promo.discountValue,
                dateDebut: new Date(promo.startDate),
                dateFin: new Date(promo.endDate)
            }
        });
    }
    // 13. Créer les commandes
    console.log('📦 Création des commandes...');
    for (const order of data.orders) {
        const dbUserId = order.userId ? userIdMap[order.userId] : null;
        const deliveryZone = data.deliveryZones.find(z => z.id === order.deliveryZoneId);
        const deliveryPerson = data.deliveryPersons.find(dp => dp.id === order.deliveryPersonId);
        const orderId = parseInt(order.id.split('-')[1] || '0');
        const createdOrder = await prisma.commande.upsert({
            where: { id: orderId },
            update: {},
            create: {
                utilisateurId: dbUserId,
                nomClient: order.customerName,
                telephoneClient: order.customerPhone,
                statut: order.status,
                montantTotal: order.totalAmount,
                fraisLivraison: order.deliveryFee,
                notes: order.notes,
                zoneLivraisonId: deliveryZone ? parseInt(deliveryZone.id) : null,
                livreurId: deliveryPerson ? parseInt(deliveryPerson.id) : null,
                creeLe: new Date(order.createdAt),
                modifieLe: new Date(order.updatedAt)
            }
        });
        // Créer les éléments de commande
        for (const item of order.items) {
            const dbProductId = productIdMap[item.productId];
            if (!dbProductId)
                continue;
            await prisma.elementCommande.create({
                data: {
                    commandeId: createdOrder.id,
                    produitId: dbProductId,
                    quantite: item.quantity,
                    prix: item.price
                }
            });
        }
        // Créer les créations personnalisées
        for (const creation of order.customCreations) {
            const size = data.creationSizes.find(s => s.name === creation.sizeId);
            if (!size)
                continue;
            const createdCreation = await prisma.creationPersonnalisee.create({
                data: {
                    commandeId: createdOrder.id,
                    tailleId: data.creationSizes.indexOf(size) + 1,
                    quantite: creation.quantity,
                    prix: creation.price
                }
            });
            // Ajouter les fruits
            for (const fruitName of creation.fruits) {
                const fruit = data.creationOptions.fruits.find(f => f === fruitName);
                if (fruit) {
                    await prisma.fruitCreation.create({
                        data: {
                            creationPersonnaliseeId: createdCreation.id,
                            fruitId: data.creationOptions.fruits.indexOf(fruit) + 1
                        }
                    });
                }
            }
            // Ajouter les sauces
            for (const sauceName of creation.sauces) {
                const sauce = data.creationOptions.sauces.find(s => s === sauceName);
                if (sauce) {
                    await prisma.sauceCreation.create({
                        data: {
                            creationPersonnaliseeId: createdCreation.id,
                            sauceId: data.creationOptions.sauces.indexOf(sauce) + 1
                        }
                    });
                }
            }
            // Ajouter les céréales
            for (const cerealeName of creation.cereales) {
                const cereale = data.creationOptions.cereales.find(c => c === cerealeName);
                if (cereale) {
                    await prisma.cerealeCreation.create({
                        data: {
                            creationPersonnaliseeId: createdCreation.id,
                            cerealeId: data.creationOptions.cereales.indexOf(cereale) + 1
                        }
                    });
                }
            }
        }
    }
    // 14. Créer le branding
    console.log('🎨 Création du branding...');
    await prisma.marque.upsert({
        where: { id: 1 },
        update: {},
        create: {
            logo: data.branding.logo,
            slogan: data.branding.slogan,
            accroche: data.branding.tagline
        }
    });
    // 15. Créer la section Hero
    console.log('🚀 Création de la section Hero...');
    const hero = await prisma.sectionHero.upsert({
        where: { id: 1 },
        update: {},
        create: {
            titre: data.hero.title,
            sousTitre: data.hero.subtitle,
            badge: data.hero.badge
        }
    });
    // Caractéristiques Hero
    for (let i = 0; i < data.hero.features.length; i++) {
        const feature = data.hero.features[i];
        if (feature) {
            await prisma.caracteristiqueHero.upsert({
                where: { id: i + 1 },
                update: {},
                create: {
                    heroId: hero.id,
                    titre: feature.title,
                    description: feature.description,
                    ordre: i
                }
            });
        }
    }
    // 16. Créer la section Catalogue
    console.log('📚 Création de la section Catalogue...');
    await prisma.sectionCatalogue.upsert({
        where: { id: 1 },
        update: {},
        create: {
            titre: data.catalog.title,
            description: data.catalog.description,
            titreCreation: data.catalog.creationTitle,
            descriptionCreation: data.catalog.creationDescription,
            boutonCreation: data.catalog.creationButtonText,
            messageVide: data.catalog.emptyMessage,
            messageVideSecondaire: data.catalog.emptySubMessage
        }
    });
    // 14. Créer la navigation
    console.log('🧭 Création de la navigation...');
    for (const navItem of data.navigation) {
        await prisma.navigation.upsert({
            where: { id: navItem.order },
            update: {},
            create: {
                nom: navItem.name,
                href: navItem.href,
                ordre: navItem.order,
                active: navItem.active
            }
        });
    }
    console.log('✅ Seeding terminé avec succès !');
}
main()
    .catch((e) => {
    console.error('❌ Erreur lors du seeding :', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map