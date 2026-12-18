import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';

/**
 * ============================================================================
 * 1. OFFICIAL 6 SQUADS (Single source of truth across Admin & Public pages)
 * ============================================================================
 */
export const SQUAD_CODES = ['CSE', 'ME', 'CE', 'EEE', 'ECE', 'MCA'];

export const SQUAD_META = {
  CSE: {
    code: 'CSE',
    name: 'Computer Science & Engg.',
    tagline: 'LOGICAL',
    accent: '#1d4ed8',
  },
  ME: {
    code: 'ME',
    name: 'Mechanical Engineering',
    tagline: 'TORQUE',
    accent: '#dc2626',
  },
  CE: {
    code: 'CE',
    name: 'Civil Engineering',
    tagline: 'CONCRETO',
    accent: '#9ca3af',
  },
  EEE: {
    code: 'EEE',
    name: 'Electrical & Electronics',
    tagline: 'POWER',
    accent: '#16a34a',
  },
  ECE: {
    code: 'ECE',
    name: 'Electronics & Comm.',
    tagline: 'SILICON',
    accent: '#eab308',
  },
  MCA: {
    code: 'MCA',
    name: 'MCA · BBA · BCA Combined Squad',
    tagline: 'COMPILER',
    accent: '#38bdf8',
  },
};

/**
 * ============================================================================
 * 2. OFFICIAL 23 FROLIC-26 SCORING EVENTS (4 / 2 / 1 per player)
 *    hasThird = true ONLY for Athletics (100m, 400m, Relay), Shot Put, Face Painting
 * ============================================================================
 */
export const OFFICIAL_EVENTS = [
  // Main Ground (Knockout: Winner x4, Runner-Up x2)
  { id: 'cricket-open', name: 'Cricket', category: 'Main Ground', division: 'Boys', players: 11, hasThird: false },
  { id: 'football-open', name: 'Football', category: 'Main Ground', division: 'Boys', players: 11, hasThird: false },
  { id: 'tug-of-war-open', name: 'Tug of War', category: 'Main Ground', division: 'Boys', players: 10, hasThird: false },

  // Courts (Knockout: Winner x4, Runner-Up x2)
  { id: 'basketball-boys', name: 'Basketball', category: 'Courts', division: 'Boys', players: 5, hasThird: false },
  { id: 'basketball-girls', name: 'Basketball', category: 'Courts', division: 'Girls', players: 5, hasThird: false },
  { id: 'volleyball-boys', name: 'Volleyball', category: 'Courts', division: 'Boys', players: 6, hasThird: false },
  { id: 'volleyball-girls', name: 'Volleyball', category: 'Courts', division: 'Girls', players: 6, hasThird: false },
  { id: 'badminton-boys', name: 'Badminton (Doubles)', category: 'Courts', division: 'Boys', players: 2, hasThird: false },
  { id: 'badminton-girls', name: 'Badminton (Doubles)', category: 'Courts', division: 'Girls', players: 2, hasThird: false },

  // Track & Field (Podium: 1st x4, 2nd x2, 3rd x1)
  { id: 'athletics-100m-boys', name: 'Athletics · 100m', category: 'Track & Field', division: 'Boys', players: 1, hasThird: true },
  { id: 'athletics-100m-girls', name: 'Athletics · 100m', category: 'Track & Field', division: 'Girls', players: 1, hasThird: true },
  { id: 'athletics-400m-boys', name: 'Athletics · 400m', category: 'Track & Field', division: 'Boys', players: 1, hasThird: true },
  { id: 'athletics-400m-girls', name: 'Athletics · 400m', category: 'Track & Field', division: 'Girls', players: 1, hasThird: true },
  { id: 'athletics-relay-boys', name: 'Athletics · 4×100m Relay', category: 'Track & Field', division: 'Boys', players: 4, hasThird: true },
  { id: 'athletics-relay-girls', name: 'Athletics · 4×100m Relay', category: 'Track & Field', division: 'Girls', players: 4, hasThird: true },
  { id: 'shot-put-open', name: 'Shot Put', category: 'Track & Field', division: 'Boys', players: 1, hasThird: true },

  // Indoor & Creative
  { id: 'chess-boys', name: 'Chess', category: 'Indoor', division: 'Boys', players: 1, hasThird: false },
  { id: 'chess-girls', name: 'Chess', category: 'Indoor', division: 'Girls', players: 1, hasThird: false },
  { id: 'carrom-boys', name: 'Carrom (Doubles)', category: 'Indoor', division: 'Boys', players: 2, hasThird: false },
  { id: 'carrom-girls', name: 'Carrom (Doubles)', category: 'Indoor', division: 'Girls', players: 2, hasThird: false },
  { id: 'tt-boys', name: 'Table Tennis', category: 'Indoor', division: 'Boys', players: 1, hasThird: false },
  { id: 'tt-girls', name: 'Table Tennis', category: 'Indoor', division: 'Girls', players: 1, hasThird: false },
  { id: 'face-painting-open', name: 'Face Painting', category: 'Creative', division: 'Open', players: 1, hasThird: true },
];

export const DEFAULT_ANNOUNCEMENTS = [
  {
    id: 'ann-pre-1',
    pinned: true,
    time: 'Pre-Fest Notice',
    venue: 'Main Ground, RVSCET',
    title: 'FROLIC 2026 Opens 21 December at 09:00 AM',
    body: 'All 8 branches assemble at the Main Ground for the Opening Ceremony, pom-pom dance performance, and Chief Guest address before Day 1 fixtures kick off.',
  },
  {
    id: 'ann-pre-2',
    pinned: false,
    time: 'Sports Committee',
    venue: 'RVSCET Campus',
    title: 'Official Match Draws & Live Scorecards',
    body: 'Live ball-by-ball Cricket scorecards, Football goal timelines, Basketball quarters, and Volleyball sets will stream right here as soon as the first whistle blows.',
  },
];

export const ROSTER_SPORTS = [
  'Cricket',
  'Football',
  'Tug of War',
  'Basketball (Boys)',
  'Basketball (Girls)',
  'Volleyball (Boys)',
  'Volleyball (Girls)',
  'Badminton Doubles (Boys)',
  'Badminton Doubles (Girls)',
  'Athletics (Boys)',
  'Athletics (Girls)',
  'Shot Put',
  'Chess (Boys)',
  'Chess (Girls)',
  'Carrom Doubles (Boys)',
  'Carrom Doubles (Girls)',
  'Table Tennis (Boys)',
  'Table Tennis (Girls)',
  'Face Painting',
];

/**
 * ============================================================================
 * 3. REAL-TIME SUBSCRIPTIONS (1 read per document, live push on every change)
 * ============================================================================
 */
function subscribeFrolicDoc(docId, fallbackData, onUpdate) {
  if (!isFirebaseConfigured || !db) {
    onUpdate(fallbackData);
    return () => {};
  }

  const ref = doc(db, 'frolic', docId);
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.exists()) {
        onUpdate({ ...fallbackData, ...snap.data() });
      } else {
        onUpdate(fallbackData);
      }
    },
    (err) => {
      console.error(`[FROLIC DB] Failed to listen to frolic/${docId}:`, err);
      onUpdate(fallbackData);
    },
  );
}

export function subscribeLive(onUpdate) {
  return subscribeFrolicDoc(
    'live',
    { matches: [], announcements: DEFAULT_ANNOUNCEMENTS },
    onUpdate,
  );
}

export function subscribeLeaderboard(onUpdate) {
  return subscribeFrolicDoc('leaderboard', { results: [] }, onUpdate);
}

export function subscribeSchedule(onUpdate) {
  return subscribeFrolicDoc('schedule', { fixtures: [] }, onUpdate);
}

export function subscribeTeams(onUpdate) {
  return subscribeFrolicDoc('teams', { squads: {} }, onUpdate);
}

/**
 * ============================================================================
 * 4. ADMIN WRITE HELPERS (Protected by Firestore Auth Rules)
 * ============================================================================
 */
async function writeFrolicDoc(docId, payload) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Check your .env.local keys.');
  }
  const ref = doc(db, 'frolic', docId);
  await setDoc(
    ref,
    {
      ...payload,
      updatedAt: Date.now(),
    },
    { merge: true },
  );
}

export function saveLiveMatches(matches) {
  return writeFrolicDoc('live', { matches });
}

export function saveAnnouncements(announcements) {
  return writeFrolicDoc('live', { announcements });
}

export function saveLeaderboardResults(results) {
  return writeFrolicDoc('leaderboard', { results });
}

export function saveScheduleFixtures(fixtures) {
  return writeFrolicDoc('schedule', { fixtures });
}

export function saveTeamsSquads(squads) {
  return writeFrolicDoc('teams', { squads });
}