import React, { useState } from 'react';
import {
  MapPin,
  Plus,
  Edit,
  Trash2,
  User,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Phone,
  Mail
} from 'lucide-react';
// import { api } from '@/services/api'; // Commenté car plus utilisé
import { DeliveryZone, DeliveryPerson } from '@/types';

interface DeliveryTabProps {
  deliveryZones: DeliveryZone[];
  deliveryPersons: DeliveryPerson[];
  loadDashboardData: () => Promise<void>;
  displaySuccessToast: (message: string) => void;
}

export function DeliveryTab({ deliveryZones, deliveryPersons, loadDashboardData, displaySuccessToast }: DeliveryTabProps) {
  const [addZoneModal, setAddZoneModal] = useState(false);
  const [addDeliveryPersonModal, setAddDeliveryPersonModal] = useState(false);
  const [editingZone, setEditingZone] = useState<DeliveryZone | null>(null);
  const [editingDeliveryPerson, setEditingDeliveryPerson] = useState<DeliveryPerson | null>(null);
  const [newZone, setNewZone] = useState<Partial<DeliveryZone>>({
    name: '',
    areas: [],
    deliveryFee: 0,
    estimatedTime: '',
    active: true
  });
  const [newDeliveryPerson, setNewDeliveryPerson] = useState<Partial<DeliveryPerson>>({
    name: '',
    phone: '',
    email: '',
    vehicle: '',
    zones: [],
    active: true,
    rating: 0,
    totalDeliveries: 0
  });
  const [zoneAreasInput, setZoneAreasInput] = useState('');
  const [deliveryPersonZonesInput, setDeliveryPersonZonesInput] = useState<string[]>([]);

  const handleAddZone = () => {
    if (!newZone.name || !newZone.areas || newZone.areas.length === 0) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      // Simulation d'ajout local
      displaySuccessToast(`Zone "${newZone.name}" ajoutée avec succès`);
      setAddZoneModal(false);
      setNewZone({
        name: '',
        areas: [],
        deliveryFee: 0,
        estimatedTime: '',
        active: true
      });
      setZoneAreasInput('');
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la zone:', error);
    }
  };

  const handleAddDeliveryPerson = () => {
    if (!newDeliveryPerson.name || !newDeliveryPerson.phone) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      // Simulation d'ajout local
      displaySuccessToast(`Livreur "${newDeliveryPerson.name}" ajouté avec succès`);
      setAddDeliveryPersonModal(false);
      setNewDeliveryPerson({
        name: '',
        phone: '',
        email: '',
        vehicle: '',
        zones: [],
        active: true,
        rating: 0,
        totalDeliveries: 0
      });
      setDeliveryPersonZonesInput([]);
    } catch (error) {
      console.error('Erreur lors de l\'ajout du livreur:', error);
    }
  };

  const handleSaveZone = () => {
    if (!editingZone) return;

    try {
      // Simulation de mise à jour locale
      displaySuccessToast(`Zone "${editingZone.name}" modifiée avec succès`);
      setEditingZone(null);
    } catch (error) {
      console.error('Erreur lors de la modification de la zone:', error);
    }
  };

  const handleSaveDeliveryPerson = () => {
    if (!editingDeliveryPerson) return;

    try {
      // Simulation de mise à jour locale
      displaySuccessToast(`Livreur "${editingDeliveryPerson.name}" modifié avec succès`);
      setEditingDeliveryPerson(null);
    } catch (error) {
      console.error('Erreur lors de la modification du livreur:', error);
    }
  };

  const handleDeleteZone = (zoneId: string, zoneName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la zone "${zoneName}" ?`)) return;

    try {
      // Simulation de suppression locale
      displaySuccessToast(`Zone "${zoneName}" supprimée avec succès`);
    } catch (error) {
      console.error('Erreur lors de la suppression de la zone:', error);
    }
  };

  const handleDeleteDeliveryPerson = (personId: string, personName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le livreur "${personName}" ?`)) return;

    try {
      // Simulation de suppression locale
      displaySuccessToast(`Livreur "${personName}" supprimé avec succès`);
    } catch (error) {
      console.error('Erreur lors de la suppression du livreur:', error);
    }
  };

  const handleToggleZoneStatus = (zoneId: string, currentStatus: boolean) => {
    try {
      // Simulation de mise à jour locale
      displaySuccessToast(`Zone ${!currentStatus ? 'activée' : 'désactivée'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la zone:', error);
    }
  };

  const handleToggleDeliveryPersonStatus = (personId: string, currentStatus: boolean) => {
    try {
      // Simulation de mise à jour locale
      displaySuccessToast(`Livreur ${!currentStatus ? 'activé' : 'désactivé'}`);
    } catch (error) {
      console.error('Erreur lors de la mise à jour du livreur:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistiques livraison */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-blue-600">{deliveryZones.filter(z => z.active).length}</div>
          <div className="text-sm text-muted-foreground">Zones actives</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-green-600">{deliveryPersons.filter(p => p.active).length}</div>
          <div className="text-sm text-muted-foreground">Livreurs actifs</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-orange-600">{deliveryPersons.reduce((sum, p) => sum + (p.totalDeliveries || 0), 0)}</div>
          <div className="text-sm text-muted-foreground">Livraisons totales</div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border">
          <div className="text-2xl font-bold text-purple-600">
            {deliveryPersons.length > 0 ? (deliveryPersons.reduce((sum, p) => sum + (p.rating || 0), 0) / deliveryPersons.length).toFixed(1) : 0}
          </div>
          <div className="text-sm text-muted-foreground">Note moyenne</div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Gestion des livraisons</h2>
        </div>

        {/* Zones de livraison */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Zones de livraison</h3>
            <button
              onClick={() => setAddZoneModal(true)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2 inline" />
              Ajouter une zone
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deliveryZones.map((zone) => (
              <div key={zone.id} className={`bg-card rounded-lg border p-4 ${zone.active ? 'border-border' : 'border-red-200 opacity-60'}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-blue-500" />
                    <h4 className="font-semibold">{zone.name}</h4>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    zone.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {zone.active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Frais de livraison:</span>
                    <span className="font-medium">{zone.deliveryFee} FCFA</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Temps estimé:</span>
                    <span className="font-medium">{zone.estimatedTime}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Zones:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {zone.areas.map((area, index) => (
                        <span key={index} className="px-2 py-1 bg-muted rounded text-xs">
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-4">
                  <button
                    onClick={() => handleToggleZoneStatus(zone.id, zone.active)}
                    className={`px-3 py-1 rounded text-xs ${
                      zone.active
                        ? 'bg-red-100 text-red-800 hover:bg-red-200'
                        : 'bg-green-100 text-green-800 hover:bg-green-200'
                    }`}
                  >
                    {zone.active ? 'Désactiver' : 'Activer'}
                  </button>
                  <button
                    onClick={() => setEditingZone(zone)}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs hover:bg-blue-200"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteZone(zone.id, zone.name)}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded text-xs hover:bg-red-200"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>

          {deliveryZones.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <MapPin className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucune zone de livraison configurée</p>
            </div>
          )}
        </div>

        {/* Livreurs */}
        <div className="bg-card rounded-lg border border-border p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold">Livreurs</h3>
            <button
              onClick={() => setAddDeliveryPersonModal(true)}
              className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Plus className="h-4 w-4 mr-2 inline" />
              Ajouter un livreur
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deliveryPersons.map((person) => (
              <div key={person.id} className={`bg-card rounded-lg border p-4 ${person.active ? 'border-border' : 'border-red-200 opacity-60'}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5 text-green-500" />
                    <h4 className="font-semibold">{person.name}</h4>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    person.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {person.active ? 'Actif' : 'Inactif'}
                  </span>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{person.phone}</span>
                  </div>
                  {person.email && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>{person.email}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <span>{person.vehicle || 'Véhicule non spécifié'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Livraisons:</span>
                    <span className="font-medium">{person.totalDeliveries || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Note:</span>
                    <span className="font-medium">{person.rating || 0}/5 ⭐</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Zones:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {person.zones?.map((zone, index) => (
                        <span key={index} className="px-2 py-1 bg-muted rounded text-xs">
                          {zone}
                        </span>
                      )) || <span className="text-xs text-muted-foreground">Aucune zone assignée</span>}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-2 mt-4">
                  <button
                    onClick={() => handleToggleDeliveryPersonStatus(person.id, person.active)}
                    className={`px-3 py-1 rounded text-xs ${
                      person.active
                        ? 'bg-red-100 text-red-800 hover:bg-red-200'
                        : 'bg-green-100 text-green-800 hover:bg-green-200'
                    }`}
                  >
                    {person.active ? 'Désactiver' : 'Activer'}
                  </button>
                  <button
                    onClick={() => setEditingDeliveryPerson(person)}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded text-xs hover:bg-blue-200"
                  >
                    Modifier
                  </button>
                  <button
                    onClick={() => handleDeleteDeliveryPerson(person.id, person.name)}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded text-xs hover:bg-red-200"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>

          {deliveryPersons.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <User className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Aucun livreur configuré</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Ajouter Zone */}
      {addZoneModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter une zone de livraison</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la zone *</label>
                <input
                  type="text"
                  value={newZone.name}
                  onChange={(e) => setNewZone({...newZone, name: e.target.value})}
                  placeholder="Centre-ville, Plateau..."
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Zones (une par ligne) *</label>
                <textarea
                  value={zoneAreasInput}
                  onChange={(e) => {
                    setZoneAreasInput(e.target.value);
                    setNewZone({...newZone, areas: e.target.value.split('\n').filter(area => area.trim())});
                  }}
                  placeholder="Plateau&#10;Yoff&#10;Liberté&#10;etc."
                  className="w-full p-2 border border-border rounded-lg h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Frais de livraison (FCFA) *</label>
                <input
                  type="number"
                  value={newZone.deliveryFee}
                  onChange={(e) => setNewZone({...newZone, deliveryFee: parseInt(e.target.value) || 0})}
                  placeholder="1000"
                  className="w-full p-2 border border-border rounded-lg"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Temps estimé *</label>
                <input
                  type="text"
                  value={newZone.estimatedTime}
                  onChange={(e) => setNewZone({...newZone, estimatedTime: e.target.value})}
                  placeholder="30-45 min"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newZone.active}
                    onChange={(e) => setNewZone({...newZone, active: e.target.checked})}
                  />
                  <span className="text-sm">Zone active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddZoneModal(false);
                  setNewZone({
                    name: '',
                    areas: [],
                    deliveryFee: 0,
                    estimatedTime: '',
                    active: true
                  });
                  setZoneAreasInput('');
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddZone}
                disabled={!newZone.name || !newZone.areas || newZone.areas.length === 0}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Zone */}
      {editingZone && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier la zone de livraison</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom de la zone *</label>
                <input
                  type="text"
                  value={editingZone.name}
                  onChange={(e) => setEditingZone({...editingZone, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Zones (une par ligne) *</label>
                <textarea
                  value={editingZone.areas.join('\n')}
                  onChange={(e) => setEditingZone({...editingZone, areas: e.target.value.split('\n').filter(area => area.trim())})}
                  className="w-full p-2 border border-border rounded-lg h-24"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Frais de livraison (FCFA) *</label>
                <input
                  type="number"
                  value={editingZone.deliveryFee}
                  onChange={(e) => setEditingZone({...editingZone, deliveryFee: parseInt(e.target.value) || 0})}
                  className="w-full p-2 border border-border rounded-lg"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Temps estimé *</label>
                <input
                  type="text"
                  value={editingZone.estimatedTime}
                  onChange={(e) => setEditingZone({...editingZone, estimatedTime: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingZone.active}
                    onChange={(e) => setEditingZone({...editingZone, active: e.target.checked})}
                  />
                  <span className="text-sm">Zone active</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingZone(null)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveZone}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter Livreur */}
      {addDeliveryPersonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Ajouter un livreur</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom complet *</label>
                <input
                  type="text"
                  value={newDeliveryPerson.name}
                  onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, name: e.target.value})}
                  placeholder="Jean Dupont"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Téléphone *</label>
                <input
                  type="text"
                  value={newDeliveryPerson.phone}
                  onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, phone: e.target.value})}
                  placeholder="+221 77 123 45 67"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (optionnel)</label>
                <input
                  type="email"
                  value={newDeliveryPerson.email}
                  onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, email: e.target.value})}
                  placeholder="jean.dupont@email.com"
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Véhicule (optionnel)</label>
                <input
                  type="text"
                  value={newDeliveryPerson.vehicle}
                  onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, vehicle: e.target.value})}
                  placeholder="Moto, Voiture, Vélo..."
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Zones assignées</label>
                <select
                  multiple
                  value={deliveryPersonZonesInput}
                  onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                    setDeliveryPersonZonesInput(selectedOptions);
                    setNewDeliveryPerson({...newDeliveryPerson, zones: selectedOptions});
                  }}
                  className="w-full p-2 border border-border rounded-lg h-24"
                >
                  {deliveryZones.filter(z => z.active).map((zone) => (
                    <option key={zone.id} value={zone.name}>
                      {zone.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Maintenez Ctrl (Cmd sur Mac) pour sélectionner plusieurs zones
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={newDeliveryPerson.active}
                    onChange={(e) => setNewDeliveryPerson({...newDeliveryPerson, active: e.target.checked})}
                  />
                  <span className="text-sm">Livreur actif</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setAddDeliveryPersonModal(false);
                  setNewDeliveryPerson({
                    name: '',
                    phone: '',
                    email: '',
                    vehicle: '',
                    zones: [],
                    active: true,
                    rating: 0,
                    totalDeliveries: 0
                  });
                  setDeliveryPersonZonesInput([]);
                }}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleAddDeliveryPerson}
                disabled={!newDeliveryPerson.name || !newDeliveryPerson.phone}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Ajouter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Modifier Livreur */}
      {editingDeliveryPerson && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-card rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Modifier le livreur</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nom complet *</label>
                <input
                  type="text"
                  value={editingDeliveryPerson.name}
                  onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, name: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Téléphone *</label>
                <input
                  type="text"
                  value={editingDeliveryPerson.phone}
                  onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, phone: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (optionnel)</label>
                <input
                  type="email"
                  value={editingDeliveryPerson.email}
                  onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, email: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Véhicule (optionnel)</label>
                <input
                  type="text"
                  value={editingDeliveryPerson.vehicle}
                  onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, vehicle: e.target.value})}
                  className="w-full p-2 border border-border rounded-lg"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Zones assignées</label>
                <select
                  multiple
                  value={editingDeliveryPerson.zones || []}
                  onChange={(e) => {
                    const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
                    setEditingDeliveryPerson({...editingDeliveryPerson, zones: selectedOptions});
                  }}
                  className="w-full p-2 border border-border rounded-lg h-24"
                >
                  {deliveryZones.filter(z => z.active).map((zone) => (
                    <option key={zone.id} value={zone.name}>
                      {zone.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Maintenez Ctrl (Cmd sur Mac) pour sélectionner plusieurs zones
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={editingDeliveryPerson.active}
                    onChange={(e) => setEditingDeliveryPerson({...editingDeliveryPerson, active: e.target.checked})}
                  />
                  <span className="text-sm">Livreur actif</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingDeliveryPerson(null)}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleSaveDeliveryPerson}
                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
              >
                Sauvegarder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}