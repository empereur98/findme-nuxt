import type { Address, SupportMessage, User } from '~/types';

/**
 * Maps a raw backend user object to the strict frontend User interface.
 */
export function mapBackendUserToFrontend(raw: any): User {
  if (!raw) return {} as User;

  let role: 'user' | 'admin' | 'support_admin' = 'user';
  const rawRole = String(raw.role || '').toLowerCase();
  
  if (rawRole.includes('support') || rawRole === 'support_admin' || rawRole === 'admin_support') {
    role = 'support_admin';
  } else if (rawRole.includes('admin')) {
    role = 'admin';
  } else if (raw.roles && Array.isArray(raw.roles)) {
    const rolesStr = raw.roles.map((r: any) => String(r).toUpperCase());
    if (rolesStr.some((r: string) => r.includes('SUPPORT'))) {
      role = 'support_admin';
    } else if (rolesStr.includes('ROLE_ADMIN') || rolesStr.includes('ADMIN')) {
      role = 'admin';
    }
  }

  return {
    id: String(raw.id || raw['@id'] || Math.random().toString(36).substr(2, 9)),
    firstName: raw.firstName || raw.prenom || raw.first_name || '',
    lastName: raw.lastName || raw.nom || raw.last_name || '',
    email: raw.email || raw.courriel || '',
    avatarUrl: raw.avatarUrl || raw.avatar || undefined,
    defaultLocation: raw.defaultLocation || raw.localisation || 'Non renseigné',
    verified: Boolean(raw.verified || raw.verifie || false),
    role,
    addressesCreatedCount: Number(raw.addressesCreatedCount || raw.adresses_count || 0),
    maxAddresses: Number(raw.maxAddresses || raw.max_adresses || 5),
    plan: (raw.plan || raw.forfait || 'free').toLowerCase() as 'free' | 'pro' | 'premium',
    phone: raw.phone || raw.telephone || undefined,
    registrationDate: raw.registrationDate || raw.createdAt || raw.dateCreation || undefined,
  };
}

/**
 * Maps a raw backend address object to the strict frontend Address interface.
 */
export function mapBackendAddressToFrontend(raw: any): Address {
  if (!raw) return {} as Address;

  const lat = raw.gps?.lat ? Number(raw.gps.lat) : (raw.lat || raw.latitude ? Number(raw.lat || raw.latitude) : 0);
  const lng = raw.gps?.lng ? Number(raw.gps.lng) : (raw.lng || raw.lon || raw.longitude ? Number(raw.lng || raw.lon || raw.longitude) : 0);

  return {
    id: String(raw.id || raw['@id'] || Math.random().toString(36).substr(2, 9)),
    code: raw.code || raw.numero || '',
    name: raw.name || raw.nom || raw.titre || 'Sans nom',
    country: raw.country || raw.pays || 'Inconnu',
    city: raw.city || raw.ville || 'Inconnu',
    district: raw.district || raw.quartier || raw.commune || '',
    street: raw.street || raw.rue || raw.avenue || undefined,
    landmark: raw.landmark || raw.repaire || raw.description || '',
    gps: { lat, lng },
    imageFacade: raw.imageFacade || raw.image || undefined,
    codePlus: raw.codePlus || raw.plusCode || '',
    ownerName: raw.ownerName || raw.proprietaire || raw.nomProprietaire || 'Inconnu',
    ownerEmail: raw.ownerEmail || raw.emailProprietaire || raw.email || '',
    status: (raw.status || raw.statut || 'En cours') as 'Vérifié' | 'En cours' | 'Attention',
    date: raw.date || raw.createdAt || raw.dateCreation || new Date().toISOString().split('T')[0],
    type: (raw.type || raw.categorie || 'Personnel') as 'Personnel' | 'Professionnel',
  };
}

/**
 * Maps a raw backend support ticket object to the strict frontend SupportMessage interface.
 */
export function mapBackendSupportMessageToFrontend(raw: any): SupportMessage {
  if (!raw) return {} as SupportMessage;

  const rawId = String(raw.id || raw.ticketId || Math.random().toString(36).substr(2, 9));
  // Format clean ticket code #TK-XXXX if not already present
  const ticketNumber = raw.ticketNumber || (rawId.length <= 6 ? `#TK-${rawId}` : `#TK-${rawId.substr(0, 4).toUpperCase()}`);

  let priority = raw.priority || 'Moyenne';
  if (typeof priority === 'string') {
    const p = priority.toLowerCase();
    if (p.includes('haut') || p.includes('high') || p.includes('urg')) priority = 'Haute';
    else if (p.includes('bas') || p.includes('low')) priority = 'Basse';
    else priority = 'Moyenne';
  }

  let status = raw.status || raw.statut || 'Ouvert';
  if (status === 'Non traité') status = 'Ouvert';
  if (status === 'Traité') status = 'Résolu';

  return {
    id: rawId,
    ticketNumber,
    userName: raw.userName || raw.nomUtilisateur || raw.nom || 'Utilisateur',
    userEmail: raw.userEmail || raw.emailUtilisateur || raw.email || '',
    subject: raw.subject || raw.sujet || raw.titre || 'Sans objet',
    message: raw.message || raw.description || raw.contenu || '',
    type: (raw.type || 'support') as 'support' | 'billing' | 'feedback' | 'other',
    status,
    priority,
    date: (typeof raw.date === 'string') ? raw.date.split('T')[0] : (raw.createdAt ? String(raw.createdAt).split('T')[0] : new Date().toISOString().split('T')[0]),
    avatarUrl: raw.avatarUrl || undefined,
    phone: raw.phone || raw.telephone || undefined,
    responseNotes: raw.responseNotes || raw.notes || undefined,
    assignedTo: raw.assignedTo || raw.assigneA || undefined,
  };
}
