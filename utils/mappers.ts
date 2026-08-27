import type { Address, SupportMessage, User } from '~/types';
import { pick, randomId, toDateOnly, todayIso } from '~/utils/format';
import { normalizeTicketPriority, normalizeTicketStatus } from '~/utils/ticket';

/**
 * A blank `User`, used as the initial and post-logout state.
 */
export function createEmptyUser(): User {
  return {
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    defaultLocation: '',
    verified: false,
    role: 'user',
    addressesCreatedCount: 0,
    maxAddresses: 5,
    plan: 'free',
  };
}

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
    id: String(pick(raw, ['id', '@id'], randomId())),
    firstName: pick(raw, ['firstName', 'prenom', 'first_name'], ''),
    lastName: pick(raw, ['lastName', 'nom', 'last_name'], ''),
    email: pick(raw, ['email', 'courriel'], ''),
    avatarUrl: pick(raw, ['avatarUrl', 'avatar'], undefined),
    defaultLocation: pick(raw, ['defaultLocation', 'localisation'], 'Non renseigné'),
    verified: Boolean(pick(raw, ['verified', 'verifie'], false)),
    role,
    addressesCreatedCount: Number(pick(raw, ['addressesCreatedCount', 'adresses_count'], 0)),
    maxAddresses: Number(pick(raw, ['maxAddresses', 'max_adresses'], 5)),
    plan: String(pick(raw, ['plan', 'forfait'], 'free')).toLowerCase() as 'free' | 'pro' | 'premium',
    phone: pick(raw, ['phone', 'telephone'], undefined),
    registrationDate: pick(raw, ['registrationDate', 'createdAt', 'dateCreation'], undefined),
  };
}

/**
 * Maps a raw backend address object to the strict frontend Address interface.
 */
export function mapBackendAddressToFrontend(raw: any): Address {
  if (!raw) return {} as Address;

  const lat = Number(raw.gps?.lat || pick(raw, ['lat', 'latitude'], 0));
  const lng = Number(raw.gps?.lng || pick(raw, ['lng', 'lon', 'longitude'], 0));

  return {
    id: String(pick(raw, ['id', '@id'], randomId())),
    code: pick(raw, ['code', 'numero'], ''),
    name: pick(raw, ['name', 'nom', 'titre'], 'Sans nom'),
    country: pick(raw, ['country', 'pays'], 'Inconnu'),
    city: pick(raw, ['city', 'ville'], 'Inconnu'),
    district: pick(raw, ['district', 'quartier', 'commune'], ''),
    street: pick(raw, ['street', 'rue', 'avenue'], undefined),
    landmark: pick(raw, ['landmark', 'repaire', 'description'], ''),
    gps: { lat, lng },
    imageFacade: pick(raw, ['imageFacade', 'image'], undefined),
    codePlus: pick(raw, ['codePlus', 'plusCode'], ''),
    ownerName: pick(raw, ['ownerName', 'proprietaire', 'nomProprietaire'], 'Inconnu'),
    ownerEmail: pick(raw, ['ownerEmail', 'emailProprietaire', 'email'], ''),
    status: pick(raw, ['status', 'statut'], 'En cours') as 'Vérifié' | 'En cours' | 'Attention',
    date: pick(raw, ['date', 'createdAt', 'dateCreation'], todayIso()),
    type: pick(raw, ['type', 'categorie'], 'Personnel') as 'Personnel' | 'Professionnel',
  };
}

/**
 * Maps a raw backend support ticket object to the strict frontend SupportMessage interface.
 */
export function mapBackendSupportMessageToFrontend(raw: any): SupportMessage {
  if (!raw) return {} as SupportMessage;

  const rawId = String(pick(raw, ['id', 'ticketId'], randomId()));
  // Format clean ticket code #TK-XXXX if not already present
  const ticketNumber = raw.ticketNumber || (rawId.length <= 6 ? `#TK-${rawId}` : `#TK-${rawId.substring(0, 4).toUpperCase()}`);

  return {
    id: rawId,
    ticketNumber,
    userName: pick(raw, ['userName', 'nomUtilisateur', 'nom'], 'Utilisateur'),
    userEmail: pick(raw, ['userEmail', 'emailUtilisateur', 'email'], ''),
    subject: pick(raw, ['subject', 'sujet', 'titre'], 'Sans objet'),
    message: pick(raw, ['message', 'description', 'contenu'], ''),
    type: pick(raw, ['type'], 'support') as 'support' | 'billing' | 'feedback' | 'other',
    status: normalizeTicketStatus(pick(raw, ['status', 'statut'], 'Ouvert')),
    priority: normalizeTicketPriority(raw.priority),
    date: toDateOnly(pick(raw, ['date', 'createdAt'], '')),
    avatarUrl: raw.avatarUrl || undefined,
    phone: pick(raw, ['phone', 'telephone'], undefined),
    responseNotes: pick(raw, ['responseNotes', 'notes'], undefined),
    assignedTo: pick(raw, ['assignedTo', 'assigneA'], undefined),
  };
}
