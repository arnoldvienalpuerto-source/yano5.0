import {
  User,
  SafetyReport,
  Announcement,
  Scholarship,
  ScholarshipApplication,
  Appointment,
  DisciplinaryRecord,
  DisciplinaryReport,
  DisciplinaryReportStatus,
  DisciplinaryReporterRole,
  DisciplinaryActionTaken,
  IncidentType,
  InterventionRecord,
  InterventionReferrerType,
  InterventionReasonType,
  InterventionStrategyType,
  InterventionStatus,
  DormRoom,
  DormApplicant,
  DormReport,
  DormReportIssueType,
  DormReportStatus,
  StudentFeedback,
  ActivityLog,
  SystemNotification,
  ArchiveItem,
  ArchiveType,
  EmergencyContact,
  AppointmentStatus,
  ApplicationStatus,
  SafetyReportStatus,
  TransactionRating,
  TransactionCategory,
  OsasServiceEvaluation,
  OsasEvaluationQuestionAnswer
} from '../types';
import { db } from './firebase';
import { collection, doc, setDoc, onSnapshot } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  sendEmail,
  sendStudentRegistrationEmail,
  sendAppointmentCreatedEmail,
  sendAppointmentStatusEmail,
  sendAnnouncementBroadcastEmail,
  sendSafetyReportAlertEmail,
  sendSafetyReportStatusUpdateEmail,
  sendScholarshipApplicationAlertEmail,
  sendScholarshipStatusEmail,
  sendDormApplicationAlertEmail,
  sendDormApplicationStatusEmail,
  sendDormReportAlertEmail,
  sendDormReportCompletedEmail,
  sendDisciplinaryReportAlertEmail,
  sendDisciplinaryRecordNoticeEmail,
} from './emailService';

const STORAGE_KEYS = {
  USERS: 'osas_users',
  ANNOUNCEMENTS: 'osas_announcements',
  SAFETY_REPORTS: 'osas_safety_reports',
  SCHOLARSHIPS: 'osas_scholarships',
  SCHOLARSHIP_APPS: 'osas_scholarship_apps',
  APPOINTMENTS: 'osas_appointments',
  DISCIPLINARY: 'osas_disciplinary',
  DISCIPLINARY_REPORTS: 'osas_disciplinary_reports',
  INTERVENTIONS: 'osas_interventions',
  DORM_ROOMS: 'osas_dorm_rooms',
  DORM_APPLICANTS: 'osas_dorm_applicants',
  DORM_REPORTS: 'osas_dorm_reports',
  FEEDBACKS: 'osas_feedbacks',
  ACTIVITY_LOGS: 'osas_activity_logs',
  NOTIFICATIONS: 'osas_notifications',
  ARCHIVE: 'osas_archive',
  PURGED_IDS: 'osas_purged_ids',
  CURRENT_USER: 'osas_current_user',
  EMAIL_LOGS: 'osas_email_logs',
  SYSTEM_LOGO: 'osas_system_logo',
  COURSES: 'osas_courses',
  WING_TYPES: 'osas_wing_types',
  TRANSACTION_RATINGS: 'osas_transaction_ratings',
  OSAS_EVALUATIONS: 'osas_evaluations',
};

// Initial Seed Users
const initialUsers: User[] = [
  {
    id: 'admin-1',
    fullName: 'Avliccon Alpuerto',
    email: 'arnoldviena@gmail.com',
    role: 'ADMIN',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    createdAt: '2024-01-01',
  },
  {
    id: 'stud-1',
    studentId: '2024-0101',
    fullName: 'Juan Dela Cruz',
    email: 'juan.dela.cruz@student.edu',
    role: 'STUDENT',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    yearLevel: '3rd Year',
    course: 'BS Information Technology',
    createdAt: '2024-01-15',
  },
  {
    id: 'stud-2',
    studentId: '2024-0102',
    fullName: 'Maria Clara',
    email: 'maria.clara@student.edu',
    role: 'STUDENT',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    yearLevel: '2nd Year',
    course: 'BS Nursing',
    createdAt: '2024-01-18',
  },
  {
    id: 'stud-3',
    studentId: '2024-0103',
    fullName: 'Jose Rizal',
    email: 'jose.rizal@student.edu',
    role: 'STUDENT',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    yearLevel: '4th Year',
    course: 'BS Computer Science',
    createdAt: '2024-01-20',
  },
];

// Initial Seed Announcements
const initialAnnouncements: Announcement[] = [
  {
    id: 'anc-1',
    title: 'University Foundation Day 2026 Celebration & Sports Fest',
    content: 'All students and faculty are invited to join the annual OSAS Sports Fest and University Cultural Night this Friday at the Main Gym.',
    category: 'SCHOOL',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    expirationDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
    imageUrl: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600&auto=format&fit=crop&q=80',
    externalLink: 'https://osas.edu/events/foundation-day',
    postedBy: 'Avliccon Alpuerto',
  },
  {
    id: 'anc-2',
    title: 'CHED Higher Education Development Fund (HEDF) Scholarship Opening',
    content: 'OSAS is now accepting scholarship applications for Academic Year 2026-2027. Full tuition coverage + monthly stipend of PHP 5,000.',
    category: 'SCHOLARSHIP',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    expirationDate: new Date(Date.now() + 86400000 * 20).toISOString().split('T')[0],
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=80',
    postedBy: 'Avliccon Alpuerto',
    scholarshipId: 'schol-1',
  },
  {
    id: 'anc-3',
    title: 'Dormitory Slot Availability for Female Wing Room 204',
    content: 'Two slots have opened up in Dormitory Block B, Room 204. First come, first served application through your student portal.',
    category: 'DORMITORY',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    expirationDate: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
    imageUrl: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&auto=format&fit=crop&q=80',
    postedBy: 'Avliccon Alpuerto',
    dormRoomId: 'dorm-204',
  },
];

// Initial Scholarships
const initialScholarships: Scholarship[] = [
  {
    id: 'schol-1',
    title: 'CHED Merit & Excellence Scholarship Program',
    description: 'Financial assistance program for regular students with a GWA of 1.75 or higher without failing grades.',
    requirements: '1. Official Transcript of Records\n2. Income Tax Return of Parents (below P300,000/yr)\n3. Certificate of Good Moral Character',
    deadline: new Date(Date.now() + 86400000 * 15).toISOString().split('T')[0],
    amount: '₱ 25,000 / Semester',
    maxSlots: 10,
    status: 'ACTIVE',
    createdAt: '2026-07-01',
  },
  {
    id: 'schol-2',
    title: 'OSAS Student Financial Grant-In-Aid',
    description: 'Tuition reduction grant for working students and working scholars assigned in university offices.',
    requirements: '1. Study Load Slip\n2. OSAS Interview Slip\n3. Recommendation from Department Chair',
    deadline: new Date(Date.now() + 86400000 * 10).toISOString().split('T')[0],
    amount: '100% Tuition Subsidy',
    maxSlots: 5,
    status: 'ACTIVE',
    createdAt: '2026-07-10',
  },
];

// Initial Safety Reports
const initialSafetyReports: SafetyReport[] = [
  {
    id: 'sr-1',
    studentId: '2024-0101',
    studentName: 'Juan Dela Cruz',
    isAnonymous: false,
    description: 'Sparking electrical outlet near Science Building Lab 202 causing immediate smoke hazard.',
    involvedPersons: 'None / Physical Facility',
    location: 'Science Building - 2nd Floor Corridor',
    reportedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'REPORTED',
    isUrgent: true,
  },
  {
    id: 'sr-2',
    studentId: '2024-0102',
    studentName: 'Maria Clara',
    isAnonymous: true,
    description: 'Suspicious unattended bag left beside Student Center benches for over 2 hours.',
    involvedPersons: 'Unknown owner',
    location: 'Student Center Grounds',
    reportedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    status: 'RESOLVED',
    isUrgent: false,
    notes: 'Campus Security checked and returned bag to owner.',
  },
];

// Initial Dorm Rooms
const initialDormRooms: DormRoom[] = [
  {
    id: 'dorm-101',
    roomNumber: 'Room 101 - Male Wing',
    floor: '1st Floor',
    capacity: 4,
    gender: 'MALE',
    occupiedCount: 2,
    status: 'AVAILABLE',
    residents: [
      { id: 'res-1', studentId: '2024-0101', studentName: 'Juan Dela Cruz', assignedDate: '2026-01-10', contactNumber: '09171234567' },
      { id: 'res-2', studentId: '2024-0103', studentName: 'Jose Rizal', assignedDate: '2026-01-12', contactNumber: '09189876543' },
    ],
  },
  {
    id: 'dorm-204',
    roomNumber: 'Room 204 - Female Wing',
    floor: '2nd Floor',
    capacity: 4,
    gender: 'FEMALE',
    occupiedCount: 1,
    status: 'AVAILABLE',
    residents: [
      { id: 'res-3', studentId: '2024-0102', studentName: 'Maria Clara', assignedDate: '2026-02-01', contactNumber: '09191112233' },
    ],
  },
];

// Initial Appointments
const initialAppointments: Appointment[] = [
  {
    id: 'app-1',
    studentId: '2024-0101',
    studentName: 'Juan Dela Cruz',
    studentEmail: 'juan.dela.cruz@student.edu',
    description: 'Counseling & Guidance regarding academic clearance and scholarship renewal.',
    preferredDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    preferredTime: '10:00 AM',
    status: 'APPROVED',
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    adminMarkedDone: false,
    studentMarkedDone: false,
  },
];

// Initial Emergency Contacts
export const emergencyContactsList: EmergencyContact[] = [
  { id: 'ec-1', name: 'University Campus Security Command', department: 'Main Gate Security Office', phoneNumber: '(02) 8920-1111 / 0917-888-9900', availableHours: '24/7 Hotlines', icon: 'ShieldAlert' },
  { id: 'ec-2', name: 'OSAS Crisis Response & Clinic', department: 'Student Welfare & Health Center', phoneNumber: '(02) 8920-2222 / 0920-555-4433', availableHours: '8:00 AM - 8:00 PM', icon: 'Cross' },
  { id: 'ec-3', name: 'Guidance & Psychological Counseling Desk', department: 'OSAS Counseling Wing', phoneNumber: '(02) 8920-3333', availableHours: '8:00 AM - 5:00 PM', icon: 'HeartHandshake' },
  { id: 'ec-4', name: 'Local City Emergency Rescue & Fire Station', department: 'National Emergency Bureau', phoneNumber: '911 / (02) 8928-0000', availableHours: '24/7 Hotline', icon: 'PhoneCall' },
];

// Helper to get from storage
function getStoredData<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return fallback;
    try {
      return JSON.parse(item);
    } catch {
      // If parsing fails (e.g. unquoted raw string like data:image/png stored directly)
      if (typeof fallback === 'string') {
        return item as unknown as T;
      }
      return fallback;
    }
  } catch {
    return fallback;
  }
}

// Helper to sanitize users object so giant base64 avatar strings are trimmed
function sanitizeUsers(users: any[]): any[] {
  if (!Array.isArray(users)) return users;
  return users.map((u) => {
    if (u && typeof u.avatarUrl === 'string' && u.avatarUrl.length > 50000) {
      return {
        ...u,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(u.fullName || u.id || 'user')}`,
      };
    }
    return u;
  });
}

function pruneNonEssentialStorage(): void {
  try {
    const logs = getStoredData<any[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
    if (logs.length > 15) {
      localStorage.setItem(STORAGE_KEYS.ACTIVITY_LOGS, JSON.stringify(logs.slice(0, 15)));
    }
    const notifs = getStoredData<any[]>(STORAGE_KEYS.NOTIFICATIONS, []);
    if (notifs.length > 15) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifs.slice(0, 15)));
    }
    const emails = getStoredData<any[]>(STORAGE_KEYS.EMAIL_LOGS, []);
    if (emails.length > 10) {
      localStorage.setItem(STORAGE_KEYS.EMAIL_LOGS, JSON.stringify(emails.slice(0, 10)));
    }
    const usersRaw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (usersRaw) {
      const parsed = JSON.parse(usersRaw);
      const sanitized = sanitizeUsers(parsed);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(sanitized));
    }
  } catch (_) {
    try {
      localStorage.removeItem(STORAGE_KEYS.EMAIL_LOGS);
      localStorage.removeItem(STORAGE_KEYS.ACTIVITY_LOGS);
    } catch (e) {}
  }
}

// Centralized Synchronization & Offline Sync Engine
let lastSyncedServerTime = 0;
const OFFLINE_QUEUE_KEY = 'osas_offline_queue';

/**
 * Safe asynchronous event dispatcher to prevent React state update during render cycles
 */
export function safeDispatchEvent(eventName: string, detail?: any): void {
  if (typeof window === 'undefined') return;
  setTimeout(() => {
    try {
      if (detail !== undefined) {
        window.dispatchEvent(new CustomEvent(eventName, { detail }));
      } else {
        window.dispatchEvent(new Event(eventName));
      }
    } catch (e) {
      console.warn('safeDispatchEvent warning:', e);
    }
  }, 0);
}

function queueOfflineSync(key: string, value: any): void {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    const queue = raw ? JSON.parse(raw) : [];
    queue.push({ key, value, timestamp: Date.now() });
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch (err) {
    console.error('Error queuing offline sync item:', err);
  }
}

export function getPurgedIds(): Set<string> {
  const list = getStoredData<string[]>(STORAGE_KEYS.PURGED_IDS, []);
  return new Set(list);
}

export function savePurgedIds(ids: Set<string>): void {
  setStoredData(STORAGE_KEYS.PURGED_IDS, Array.from(ids));
}

function mergeCollectionWithLocal(key: string, incomingVal: any): { mergedVal: any; hasChanges: boolean } {
  const localValStr = localStorage.getItem(key);
  if (!localValStr) {
    return { mergedVal: incomingVal, hasChanges: true };
  }

  let localVal: any;
  try {
    localVal = JSON.parse(localValStr);
  } catch {
    return { mergedVal: incomingVal, hasChanges: true };
  }

  const purgedIds = getPurgedIds();

  if (Array.isArray(localVal) && Array.isArray(incomingVal)) {
    const map = new Map<string, any>();
    localVal.forEach((item) => {
      if (item && typeof item === 'object' && item.id) {
        const idStr = String(item.id);
        if (!purgedIds.has(idStr)) {
          map.set(idStr, item);
        }
      }
    });

    let modified = false;
    incomingVal.forEach((item) => {
      if (item && typeof item === 'object' && item.id) {
        const id = String(item.id);
        if (purgedIds.has(id)) {
          return;
        }
        const localItem = map.get(id);
        if (!localItem) {
          map.set(id, item);
          modified = true;
        } else {
          const incomingTime = item.updatedAt || 0;
          const localTime = localItem.updatedAt || 0;
          if (incomingTime > localTime) {
            map.set(id, item);
            modified = true;
          }
        }
      }
    });

    if (modified) {
      return { mergedVal: Array.from(map.values()), hasChanges: true };
    }
    return { mergedVal: localVal, hasChanges: false };
  }

  if (JSON.stringify(localVal) !== JSON.stringify(incomingVal)) {
    return { mergedVal: incomingVal, hasChanges: true };
  }
  return { mergedVal: localVal, hasChanges: false };
}

let isSeededOrHydrated = false;
let firestoreListenerUnsub: (() => void) | null = null;

export function setupFirestoreSync(): void {
  if (typeof window === 'undefined') return;
  if (firestoreListenerUnsub) return;

  try {
    const storeRef = collection(db, 'osas_store');
    firestoreListenerUnsub = onSnapshot(
      storeRef,
      (snapshot) => {
        let changed = false;

        if (!snapshot.empty) {
          isSeededOrHydrated = true;
          const fullCloudData: Record<string, any> = {};

          snapshot.docs.forEach((docSnap) => {
            const key = docSnap.id;
            const data = docSnap.data();
            if (data && data.value !== undefined) {
              const { mergedVal, hasChanges } = mergeCollectionWithLocal(key, data.value);
              fullCloudData[key] = mergedVal;
              if (hasChanges) {
                localStorage.setItem(key, JSON.stringify(mergedVal));
                changed = true;
              }
            }
          });

          // Sync Express server memory so /api/db stays aligned with Firestore
          if (changed) {
            fetch('/api/db/sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fullSync: fullCloudData }),
            }).catch(() => {});
          }
        } else {
          // If Firestore is completely empty in cloud, seed defaults once
          if (!isSeededOrHydrated) {
            isSeededOrHydrated = true;
            seedInitialDataIfNeeded();
          }
        }

        if (changed) {
          safeDispatchEvent('osas_storage_updated');
          safeDispatchEvent('osas_logo_updated');
        }
      },
      (error) => {
        console.warn('Firestore real-time sync snapshot warning:', error);
      }
    );
  } catch (err) {
    console.warn('Firestore setup error:', err);
  }
}

export async function syncDataToServer(key: string, value: any): Promise<void> {
  if (typeof window === 'undefined') return;
  lastSyncedServerTime = Date.now();
  if (!navigator.onLine) {
    queueOfflineSync(key, value);
    return;
  }

  // 1. Centralized Firebase Firestore sync
  try {
    const docRef = doc(db, 'osas_store', key);
    await setDoc(docRef, { value, updatedAt: Date.now() }, { merge: true });
  } catch (firestoreErr) {
    console.warn(`Firestore sync error for key ${key}:`, firestoreErr);
    queueOfflineSync(key, value);
  }

  // 2. Express server fallback sync
  try {
    const res = await fetch('/api/db/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.lastUpdated) {
        lastSyncedServerTime = data.lastUpdated;
      }
    }
  } catch (err) {
    // Silent handling for Express fallback
  }
}

export async function flushOfflineQueue(): Promise<void> {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  try {
    const rawQueue = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!rawQueue) return;
    const queue = JSON.parse(rawQueue);
    if (!Array.isArray(queue) || queue.length === 0) return;

    for (const item of queue) {
      await fetch('/api/db/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: item.key, value: item.value }),
      });
    }

    localStorage.removeItem(OFFLINE_QUEUE_KEY);
    fetchServerState();
  } catch (err) {
    console.warn('Error flushing offline queue:', err);
  }
}

export async function fetchServerState(): Promise<void> {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  try {
    const res = await fetch('/api/db');
    if (res.ok) {
      const payload = await res.json();
      if (payload.data && typeof payload.data === 'object' && Object.keys(payload.data).length > 0) {
        let changed = false;
        Object.keys(payload.data).forEach((k) => {
          const serverVal = payload.data[k];
          if (serverVal !== undefined && serverVal !== null) {
            const { mergedVal, hasChanges } = mergeCollectionWithLocal(k, serverVal);
            if (hasChanges) {
              localStorage.setItem(k, JSON.stringify(mergedVal));
              changed = true;
            }
          }
        });

        if (payload.lastUpdated) {
          lastSyncedServerTime = Math.max(lastSyncedServerTime, payload.lastUpdated);
        }

        if (changed) {
          safeDispatchEvent('osas_storage_updated');
        }
      }
    }
  } catch (err) {
    // Offline mode active
  }
}

export async function pollServerUpdates(): Promise<void> {
  if (typeof window === 'undefined' || !navigator.onLine) return;
  try {
    const res = await fetch(`/api/db/poll?since=${lastSyncedServerTime}`);
    if (res.ok) {
      const payload = await res.json();
      if (payload.updated && payload.data && typeof payload.data === 'object' && Object.keys(payload.data).length > 0) {
        let changed = false;
        Object.keys(payload.data).forEach((k) => {
          const serverVal = payload.data[k];
          if (serverVal !== undefined && serverVal !== null) {
            const { mergedVal, hasChanges } = mergeCollectionWithLocal(k, serverVal);
            if (hasChanges) {
              localStorage.setItem(k, JSON.stringify(mergedVal));
              changed = true;
            }
          }
        });

        if (payload.lastUpdated) {
          lastSyncedServerTime = payload.lastUpdated;
        }

        if (changed) {
          safeDispatchEvent('osas_storage_updated');
        }
      }
    }
  } catch (err) {
    // Silent handling when offline
  }
}

// Global Network Status Events and Real-time Timer Initialization
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    safeDispatchEvent('osas_network_status_change');
    flushOfflineQueue();
  });
  window.addEventListener('offline', () => {
    safeDispatchEvent('osas_network_status_change');
  });

  // Cross-tab Instant Sync
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith('osas_')) {
      safeDispatchEvent('osas_storage_updated');
    }
  });

  // Initial Sync & Start Polling Loop
  setupFirestoreSync();
  fetchServerState().then(() => flushOfflineQueue());
  setInterval(() => {
    pollServerUpdates();
  }, 1000);

  // Fast trigger on tab focus / visibility
  window.addEventListener('focus', () => {
    pollServerUpdates();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      pollServerUpdates();
    }
  });
}

// Helper to save to storage safely with quota error fallback and server sync
function setStoredData<T>(key: string, value: T): void {
  let targetVal: any = value;
  if (key === STORAGE_KEYS.USERS && Array.isArray(value)) {
    targetVal = sanitizeUsers(value);
  } else if (key === STORAGE_KEYS.CURRENT_USER && value && typeof (value as any).avatarUrl === 'string') {
    const cur = value as any;
    if (cur.avatarUrl.length > 50000) {
      targetVal = {
        ...cur,
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(cur.fullName || 'user')}`,
      };
    }
  }

  try {
    localStorage.setItem(key, JSON.stringify(targetVal));
    safeDispatchEvent('osas_storage_updated');
  } catch (err) {
    console.warn(`Quota exceeded or storage error saving ${key}. Cleaning up legacy data...`, err);
    pruneNonEssentialStorage();

    try {
      localStorage.setItem(key, JSON.stringify(targetVal));
      safeDispatchEvent('osas_storage_updated');
    } catch (retryErr) {
      console.error(`Final attempt failed saving ${key}:`, retryErr);
    }
  }

  // Push updates to Centralized Database server & Offline Queue
  syncDataToServer(key, targetVal);
}

// Ensure default data is seeded ONLY IF database is confirmed empty locally and in cloud
export function seedInitialDataIfNeeded(): void {
  if (isSeededOrHydrated) return;
  if (localStorage.getItem(STORAGE_KEYS.USERS)) {
    isSeededOrHydrated = true;
    return;
  }
  isSeededOrHydrated = true;

  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    setStoredData(STORAGE_KEYS.USERS, initialUsers);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ANNOUNCEMENTS)) {
    setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, initialAnnouncements);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SCHOLARSHIPS)) {
    setStoredData(STORAGE_KEYS.SCHOLARSHIPS, initialScholarships);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SAFETY_REPORTS)) {
    setStoredData(STORAGE_KEYS.SAFETY_REPORTS, initialSafetyReports);
  }
  if (!localStorage.getItem(STORAGE_KEYS.DORM_ROOMS)) {
    setStoredData(STORAGE_KEYS.DORM_ROOMS, initialDormRooms);
  }
  if (!localStorage.getItem(STORAGE_KEYS.APPOINTMENTS)) {
    setStoredData(STORAGE_KEYS.APPOINTMENTS, initialAppointments);
  }
  if (!localStorage.getItem(STORAGE_KEYS.DISCIPLINARY)) {
    setStoredData(STORAGE_KEYS.DISCIPLINARY, [
      {
        id: 'disc-1',
        studentId: '2024-0103',
        studentName: 'Jose Rizal',
        offenseType: 'Minor Offense - ID Tag Violation',
        description: 'Repeatedly entering campus building without wearing official student ID badge.',
        sanction: 'Verbal Warning & Written Undertaking',
        dateLogged: '2026-02-10',
        issuedBy: 'Avliccon Alpuerto',
        status: 'SANCTIONED',
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.DISCIPLINARY_REPORTS)) {
    setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, [
      {
        id: 'drep-1',
        reporterStudentId: '2024-0101',
        reporterName: 'Juan Dela Cruz',
        reporterCourse: 'BS Information Technology',
        reporterYearLevel: '3rd Year',
        reporterContactNumber: '09171234567',
        reportedStudentName: 'Pedro Penduko',
        reportedStudentId: '2024-0104',
        reportedStudentCourse: 'BS Business Administration',
        reportedStudentYearLevel: '2nd Year',
        incidentType: 'Vaping',
        description: 'Caught repeatedly using e-cigarette/vape device inside the 3rd floor hallway restroom during break hours.',
        location: 'Main Academic Building - 3rd Floor Restroom',
        submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: 'UNDER_INVESTIGATION',
        investigationNotes: 'CCTV footage requested from campus security. Student summoned for initial interview.',
        declarationAccepted: true,
      },
      {
        id: 'drep-2',
        reporterStudentId: '2024-0102',
        reporterName: 'Maria Clara',
        reporterCourse: 'BS Nursing',
        reporterYearLevel: '2nd Year',
        reporterContactNumber: '09191112233',
        reportedStudentName: 'Unknown / Group of students',
        incidentType: 'Tobacco/Nicotine use',
        description: 'Smoking cigarettes behind the University Library gazebo area near emergency fire exit.',
        location: 'University Library - Rear Gazebo',
        submittedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        status: 'SUBMITTED',
        declarationAccepted: true,
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.INTERVENTIONS)) {
    setStoredData(STORAGE_KEYS.INTERVENTIONS, [
      {
        id: 'intv-1',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        course: 'BS Information Technology',
        yearLevel: '3rd Year',
        contactNumber: '09171234567',
        address: 'Brgy. San Jose, City Proper',
        dateOfReferral: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0],
        referredBy: 'Faculty',
        nameOfReferrer: 'Prof. Ricardo Gomez',
        relationshipToStudent: 'Academic Program Chair / Subject Adviser',
        reasons: ['Academic Concerns', 'Attendance/Absenteeism'],
        descriptionOfConcerns: 'Student has shown declining midterm grades and missed 4 consecutive laboratory sessions due to part-time work commitments.',
        strategies: ['Academic Advising', 'Counseling Services', 'Monitoring and Follow-up'],
        nextSteps: 'Scheduled bi-weekly progress review with adviser; adjusted tutorial class schedule.',
        responsibleParties: 'Guidance Counselor, Prof. Ricardo Gomez (Adviser), Student',
        status: 'ACTIVE',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        createdBy: 'Avliccon Alpuerto (Admin)',
      },
      {
        id: 'intv-2',
        studentId: '2024-0102',
        studentName: 'Maria Clara',
        course: 'BS Nursing',
        yearLevel: '2nd Year',
        contactNumber: '09191112233',
        address: 'Block 4 Lot 12, Sunrise Village',
        dateOfReferral: new Date(Date.now() - 86400000 * 7).toISOString().split('T')[0],
        referredBy: 'Counselor',
        nameOfReferrer: 'Guidance Desk',
        relationshipToStudent: 'OSAS Counselor',
        reasons: ['Mental Health Concerns', 'Financial Concerns'],
        descriptionOfConcerns: 'Student expressed significant stress and financial difficulty covering clinical duty laboratory requirements.',
        strategies: ['Counseling Services', 'Financial Assistance Referral', 'Parent/Guardian Conference'],
        nextSteps: 'Endorsed for Student Grant-In-Aid emergency stipend; 3-session stress-coping module.',
        responsibleParties: 'OSAS Guidance Team, Scholarship Coordinator',
        status: 'FOLLOW_UP_REQUIRED',
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        createdBy: 'Avliccon Alpuerto (Admin)',
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SCHOLARSHIP_APPS)) {
    setStoredData(STORAGE_KEYS.SCHOLARSHIP_APPS, [
      {
        id: 'sapp-1',
        scholarshipId: 'schol-1',
        scholarshipTitle: 'CHED Merit & Excellence Scholarship Program',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        studentEmail: 'juan.dela.cruz@student.edu',
        course: 'BS Information Technology',
        yearLevel: '3rd Year',
        appliedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: 'PENDING',
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.DORM_APPLICANTS)) {
    setStoredData(STORAGE_KEYS.DORM_APPLICANTS, [
      {
        id: 'dapp-1',
        studentId: '2024-0103',
        studentName: 'Jose Rizal',
        studentEmail: 'jose.rizal@student.edu',
        address: 'Calamba, Laguna (Province)',
        reason: 'Long daily commute of 3+ hours affecting academic performance.',
        appliedAt: new Date(Date.now() - 86400000 * 1).toISOString(),
        status: 'PENDING',
        attachmentName: 'Dorm_Application_Form_Signed.pdf',
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.FEEDBACKS)) {
    setStoredData(STORAGE_KEYS.FEEDBACKS, [
      {
        id: 'fb-1',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        title: 'Appreciation for Quick Scholarship Processing',
        content: 'Thank you OSAS team for speeding up the validation of our CHED grant applications!',
        submittedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ACTIVITY_LOGS)) {
    setStoredData(STORAGE_KEYS.ACTIVITY_LOGS, [
      {
        id: 'log-1',
        action: 'System Initialized',
        module: 'Core System',
        performedBy: 'System Engine',
        details: 'OSAS Management System loaded with default database schemas and roles.',
        timestamp: new Date().toISOString(),
      },
      {
        id: 'log-2',
        action: 'Announcement Posted',
        module: 'Announcements',
        performedBy: 'Avliccon Alpuerto (Admin)',
        details: 'Posted University Foundation Day 2026 Celebration notice.',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS)) {
    setStoredData(STORAGE_KEYS.NOTIFICATIONS, [
      {
        id: 'notif-1',
        userId: 'ADMIN',
        title: 'Urgent Safety Report Received',
        message: 'Juan Dela Cruz reported a smoking electrical socket in Science Building.',
        type: 'SAFETY',
        isRead: false,
        createdAt: new Date().toISOString(),
        linkModule: 'safety_reports',
      },
      {
        id: 'notif-fb',
        userId: 'ADMIN',
        title: 'New Student Feedback Received',
        message: 'Juan Dela Cruz submitted feedback: "Appreciation for Quick Scholarship Processing"',
        type: 'SYSTEM',
        isRead: false,
        createdAt: new Date().toISOString(),
        linkModule: 'student_feedbacks',
      },
      {
        id: 'notif-2',
        userId: '2024-0101',
        title: 'Appointment Approved',
        message: 'Your OSAS guidance appointment has been approved for 10:00 AM.',
        type: 'APPOINTMENT',
        isRead: false,
        createdAt: new Date().toISOString(),
        linkModule: 'appointments',
      }
    ]);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ARCHIVE)) {
    setStoredData(STORAGE_KEYS.ARCHIVE, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTION_RATINGS)) {
    const past2Days = new Date(Date.now() - 86400000 * 2).toISOString();
    const past4Days = new Date(Date.now() - 86400000 * 4).toISOString();
    const past7Days = new Date(Date.now() - 86400000 * 7).toISOString();
    const past14Days = new Date(Date.now() - 86400000 * 14).toISOString();
    const past30Days = new Date(Date.now() - 86400000 * 30).toISOString();
    const past60Days = new Date(Date.now() - 86400000 * 60).toISOString();

    setStoredData(STORAGE_KEYS.TRANSACTION_RATINGS, [
      {
        id: 'tr-1',
        transactionId: 'app-completed-1',
        category: 'APPOINTMENT',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        rating: 5,
        ratingLabel: '5 Stars - Napakahusay (Excellent)',
        comment: 'Napakabait at napakabilis mag-asikaso ng guidance counselor!',
        createdAt: past2Days,
        titleOrDetails: 'Counseling & Financial Assistance Inquiry',
      },
      {
        id: 'tr-2',
        transactionId: 'dorm-completed-1',
        category: 'DORM_REPORT',
        studentId: '2024-0102',
        studentName: 'Maria Clara',
        rating: 5,
        ratingLabel: '5 Stars - Napakahusay (Excellent)',
        comment: 'Agad na-ayos ang sira sa faucet sa Room 204. Salamat OSAS!',
        createdAt: past4Days,
        titleOrDetails: 'Broken Faucet in Room 204',
      },
      {
        id: 'tr-3',
        transactionId: 'app-completed-2',
        category: 'APPOINTMENT',
        studentId: '2024-0103',
        studentName: 'Jose Rizal',
        rating: 4,
        ratingLabel: '4 Stars - Napakamabuti (Very Good)',
        comment: 'Maayos ang paliwanag tungkol sa disciplinary clearances.',
        createdAt: past7Days,
        titleOrDetails: 'Clearance Counseling Session',
      },
      {
        id: 'tr-4',
        transactionId: 'dorm-completed-2',
        category: 'DORM_REPORT',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        rating: 5,
        ratingLabel: '5 Stars - Napakahusay (Excellent)',
        comment: 'Napakalinis at mabilis ang pag-asikaso sa maintenance request.',
        createdAt: past14Days,
        titleOrDetails: 'Aircon Filter Maintenance Room 102',
      },
      {
        id: 'tr-5',
        transactionId: 'app-completed-3',
        category: 'APPOINTMENT',
        studentId: '2024-0102',
        studentName: 'Maria Clara',
        rating: 5,
        ratingLabel: '5 Stars - Napakahusay (Excellent)',
        comment: 'Very helpful counseling session!',
        createdAt: past30Days,
        titleOrDetails: 'Scholarship Consultation Session',
      },
      {
        id: 'tr-6',
        transactionId: 'dorm-completed-3',
        category: 'DORM_REPORT',
        studentId: '2024-0103',
        studentName: 'Jose Rizal',
        rating: 4,
        ratingLabel: '4 Stars - Napakamabuti (Very Good)',
        comment: 'Water supply restored promptly.',
        createdAt: past60Days,
        titleOrDetails: 'Water Supply Issue in East Wing',
      },
    ]);
  }

  if (!localStorage.getItem(STORAGE_KEYS.OSAS_EVALUATIONS)) {
    const past1Day = new Date(Date.now() - 86400000 * 1).toISOString();
    const past5Days = new Date(Date.now() - 86400000 * 5).toISOString();
    const past12Days = new Date(Date.now() - 86400000 * 12).toISOString();
    const past25Days = new Date(Date.now() - 86400000 * 25).toISOString();
    const past50Days = new Date(Date.now() - 86400000 * 50).toISOString();

    const sampleAnswers1 = [
      { questionId: 1, questionText: 'Promptness & Efficiency', score: 5 },
      { questionId: 2, questionText: 'Staff Courtesy', score: 5 },
      { questionId: 3, questionText: 'Clarity of Information', score: 5 },
      { questionId: 4, questionText: 'Accessibility & Support', score: 4 },
      { questionId: 5, questionText: 'Scholarship Services', score: 5 },
      { questionId: 6, questionText: 'Appointment Handling', score: 5 },
      { questionId: 7, questionText: 'Dormitory Management', score: 4 },
      { questionId: 8, questionText: 'Overall Service Quality', score: 5 },
    ];

    const sampleAnswers2 = [
      { questionId: 1, questionText: 'Promptness & Efficiency', score: 4 },
      { questionId: 2, questionText: 'Staff Courtesy', score: 5 },
      { questionId: 3, questionText: 'Clarity of Information', score: 4 },
      { questionId: 4, questionText: 'Accessibility & Support', score: 5 },
      { questionId: 5, questionText: 'Scholarship Services', score: 5 },
      { questionId: 6, questionText: 'Appointment Handling', score: 4 },
      { questionId: 7, questionText: 'Dormitory Management', score: 4 },
      { questionId: 8, questionText: 'Overall Service Quality', score: 5 },
    ];

    setStoredData(STORAGE_KEYS.OSAS_EVALUATIONS, [
      {
        id: 'ose-1',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        answers: sampleAnswers1,
        overallAverage: 4.75,
        overallLabel: '5 Stars - Napakahusay (Excellent)',
        feedbackContent: 'Napakaayos ng pamamahala ng OSAS ngayon. Mabilis sumagot sa mga katanungan online.',
        submittedAt: past1Day,
      },
      {
        id: 'ose-2',
        studentId: '2024-0102',
        studentName: 'Maria Clara',
        answers: sampleAnswers2,
        overallAverage: 4.5,
        overallLabel: '5 Stars - Napakahusay (Excellent)',
        feedbackContent: 'Mababait ang mga staff at laging nakangiti tuwing nagpoproseso ng scholarship.',
        submittedAt: past5Days,
      },
      {
        id: 'ose-3',
        studentId: '2024-0103',
        studentName: 'Jose Rizal',
        answers: sampleAnswers1,
        overallAverage: 4.75,
        overallLabel: '5 Stars - Napakahusay (Excellent)',
        feedbackContent: 'Sana magpatuloy ang ganitong kagandang serbisyo para sa mga estudyante ng DCC.',
        submittedAt: past12Days,
      },
      {
        id: 'ose-4',
        studentId: '2024-0101',
        studentName: 'Juan Dela Cruz',
        answers: sampleAnswers2,
        overallAverage: 4.5,
        overallLabel: '5 Stars - Napakahusay (Excellent)',
        feedbackContent: 'Very reliable student affairs office!',
        submittedAt: past25Days,
      },
      {
        id: 'ose-5',
        studentId: '2024-0102',
        studentName: 'Maria Clara',
        answers: sampleAnswers1,
        overallAverage: 4.75,
        overallLabel: '5 Stars - Napakahusay (Excellent)',
        feedbackContent: 'Maganda at malinis ang proseso.',
        submittedAt: past50Days,
      },
    ]);
  }
}

export function initStorageEngine(): void {
  // Migrate any previous admin name from Dr. Maria Santos to Avliccon Alpuerto
  try {
    const rawUsers = localStorage.getItem(STORAGE_KEYS.USERS);
    if (rawUsers && rawUsers.includes('Dr. Maria Santos')) {
      const updated = rawUsers.replaceAll('Dr. Maria Santos', 'Avliccon Alpuerto');
      localStorage.setItem(STORAGE_KEYS.USERS, updated);
      syncDataToServer(STORAGE_KEYS.USERS, JSON.parse(updated));
    }
    const rawCurUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (rawCurUser && rawCurUser.includes('Dr. Maria Santos')) {
      const updated = rawCurUser.replaceAll('Dr. Maria Santos', 'Avliccon Alpuerto');
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, updated);
      syncDataToServer(STORAGE_KEYS.CURRENT_USER, JSON.parse(updated));
    }
  } catch (e) {
    console.warn('[Storage Migration] Non-fatal:', e);
  }

  setupFirestoreSync();
}

// Call initialization
initStorageEngine();

// --- SUCCESS TRANSACTION MODAL TRIGGER ---
export function triggerSuccessTransaction(message: string, subMessage?: string): void {
  safeDispatchEvent('osas_success_transaction', { message, subMessage });
}

// --- SYSTEM LOGO API ---
export function getSystemLogo(): string {
  const logo = getStoredData<string>(STORAGE_KEYS.SYSTEM_LOGO, '/dcc_logo.svg');
  return logo && logo.trim() ? logo : '/dcc_logo.svg';
}

export function setSystemLogo(logoUrl: string): void {
  setStoredData(STORAGE_KEYS.SYSTEM_LOGO, logoUrl);
  safeDispatchEvent('osas_logo_updated');
  triggerSuccessTransaction('System Logo Updated', 'The system logo has been successfully updated across OSAS.');
}

// --- COURSES API ---
export function getCourses(): string[] {
  return getStoredData<string[]>(STORAGE_KEYS.COURSES, ['BS ENTREPRENEURSHIP']);
}

export function addCourse(courseName: string, adminName?: string): string[] {
  const courses = getCourses();
  const trimmed = courseName.trim().toUpperCase();
  if (trimmed && !courses.includes(trimmed)) {
    const updated = [...courses, trimmed];
    setStoredData(STORAGE_KEYS.COURSES, updated);
    triggerSuccessTransaction('Course Added', `The academic program "${trimmed}" has been added.`);
    if (adminName) {
      logActivity('Add Course', 'System Settings', adminName, `Added course "${trimmed}".`);
    }
    return updated;
  }
  return courses;
}

export function deleteCourse(courseName: string, adminName?: string): string[] {
  const courses = getCourses();
  const updated = courses.filter((c) => c !== courseName);
  setStoredData(STORAGE_KEYS.COURSES, updated);
  triggerSuccessTransaction('Course Removed', `The program "${courseName}" has been deleted.`);
  if (adminName) {
    logActivity('Delete Course', 'System Settings', adminName, `Deleted course "${courseName}".`);
  }
  return updated;
}

// --- WING TYPES API ---
export function getWingTypes(): string[] {
  return getStoredData<string[]>(STORAGE_KEYS.WING_TYPES, ['Male Wing', 'Female Wing', 'Co-Ed Wing', 'East Wing', 'West Wing']);
}

export function addWingType(wingName: string): string[] {
  const wings = getWingTypes();
  const trimmed = wingName.trim();
  if (trimmed && !wings.includes(trimmed)) {
    const updated = [...wings, trimmed];
    setStoredData(STORAGE_KEYS.WING_TYPES, updated);
    triggerSuccessTransaction('Wing Type Added', `The dormitory wing "${trimmed}" has been added.`);
    return updated;
  }
  return wings;
}

export function deleteWingType(wingName: string): string[] {
  const wings = getWingTypes();
  const updated = wings.filter((w) => w !== wingName);
  setStoredData(STORAGE_KEYS.WING_TYPES, updated);
  triggerSuccessTransaction('Wing Type Removed', `The wing type "${wingName}" has been removed.`);
  return updated;
}

// --- DORM REPORTS API ---
export function getDormReports(role?: 'ADMIN' | 'STUDENT'): DormReport[] {
  const reports = getStoredData<DormReport[]>(STORAGE_KEYS.DORM_REPORTS, [
    {
      id: 'dr-1',
      studentId: '2024-0101',
      studentName: 'Juan Dela Cruz',
      roomNumber: 'Room 101 - Male Wing',
      issueType: 'WATER_SHORTAGE',
      description: 'Low water pressure and intermittent water supply on the 1st floor.',
      reportedAt: new Date(Date.now() - 86400000).toISOString(),
      status: 'IN_PROGRESS',
      studentMarkedDone: true,
      adminMarkedDone: false,
    }
  ]);

  const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  return reports.filter((r) => {
    if (r.status === 'COMPLETED') {
      if (role === 'STUDENT') {
        return false;
      }
      if (r.completedAt) {
        const completedTime = new Date(r.completedAt).getTime();
        if (now - completedTime > ONE_WEEK_MS) {
          return false;
        }
      }
    }
    return true;
  });
}

export function submitDormReport(
  student: User,
  roomNumber: string,
  issueType: DormReportIssueType,
  description: string
): DormReport {
  const reports = getDormReports();
  const newReport: DormReport = {
    id: `dr-${Date.now()}`,
    studentId: student.studentId || student.id,
    studentName: student.fullName,
    roomNumber,
    issueType,
    description,
    reportedAt: new Date().toISOString(),
    status: 'PENDING',
    adminMarkedDone: false,
    studentMarkedDone: false,
  };

  setStoredData(STORAGE_KEYS.DORM_REPORTS, [newReport, ...reports]);
  sendNotification('ADMIN', 'New Dorm Report Submitted', `${student.fullName} (${roomNumber}): ${issueType}`, 'DORM');
  triggerSuccessTransaction('Dorm Report Submitted', 'Your dormitory report has been filed with OSAS administration.');
  logActivity('Dorm Report Submitted', 'Dormitory', student.fullName, `Reported dorm issue: ${issueType} in ${roomNumber}.`);

  // Dispatch email notification to Admin & confirmation to Student
  sendDormReportAlertEmail(newReport, student.email).catch((err) =>
    console.warn('[Dorm Report Email] Error:', err)
  );

  return newReport;
}

export function toggleDormReportMarkDone(reportId: string, role: 'ADMIN' | 'STUDENT', actorName: string): void {
  const reports = getStoredData<DormReport[]>(STORAGE_KEYS.DORM_REPORTS, []);
  let targetStudentId = '';
  let isBothDone = false;
  let finishedReport: DormReport | null = null;

  const updated = reports.map((r) => {
    if (r.id === reportId) {
      targetStudentId = r.studentId;
      const adminDone = role === 'ADMIN' ? !r.adminMarkedDone : !!r.adminMarkedDone;
      const studentDone = role === 'STUDENT' ? !r.studentMarkedDone : !!r.studentMarkedDone;
      const isCompleted = adminDone && studentDone;
      isBothDone = isCompleted;
      const newStatus: DormReportStatus = isCompleted ? 'COMPLETED' : (adminDone || studentDone) ? 'IN_PROGRESS' : 'PENDING';

      const res = {
        ...r,
        adminMarkedDone: adminDone,
        studentMarkedDone: studentDone,
        status: newStatus,
        completedAt: isCompleted ? (r.completedAt || new Date().toISOString()) : undefined,
      };
      if (isCompleted) {
        finishedReport = res;
      }
      return res;
    }
    return r;
  });

  setStoredData(STORAGE_KEYS.DORM_REPORTS, updated);

  if (targetStudentId) {
    if (isBothDone) {
      sendNotification(targetStudentId, `Dorm Maintenance Issue Resolved!`, `Both Admin and Student confirmed resolution for dorm report.`, 'DORM');
      sendNotification('ADMIN', `Dorm Maintenance Issue Resolved!`, `Dorm report ${reportId} for Student ID ${targetStudentId} is now fully resolved.`, 'DORM');

      // Dispatch resolution email to student
      if (finishedReport) {
        const users = getUsers();
        const studentUser = users.find((u) => u.studentId === targetStudentId || u.id === targetStudentId);
        if (studentUser?.email) {
          sendDormReportCompletedEmail(finishedReport, studentUser.email).catch((err) =>
            console.warn('[Dorm Report Completed Email] Error:', err)
          );
        }
      }
    } else if (role === 'ADMIN') {
      sendNotification(targetStudentId, `Dorm Report Updated by OSAS Admin`, `Admin ${actorName} updated dorm report status.`, 'DORM');
    } else {
      sendNotification('ADMIN', `Dorm Report Updated by Student`, `Student ${actorName} updated dorm report status.`, 'DORM');
    }
  }

  triggerSuccessTransaction('Dorm Report Updated', `${actorName} marked the dorm report task step as Done.`);
  logActivity('Update Dorm Report', 'Dormitory', actorName, `Toggled done status for dorm report ${reportId}.`);
}

// --- LOGGING & NOTIFICATIONS API ---
export function logActivity(action: string, module: string, performedBy: string, details: string): void {
  const logs = getStoredData<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
  const newLog: ActivityLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    action,
    module,
    performedBy,
    details,
    timestamp: new Date().toISOString(),
  };
  setStoredData(STORAGE_KEYS.ACTIVITY_LOGS, [newLog, ...logs]);
}

export function triggerSimulatedEmail(toEmail: string, subject: string, body: string): void {
  sendEmail({
    to: toEmail,
    subject,
    html: `<div style="font-family: Arial, sans-serif; line-height: 1.6; color: #1e293b; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #0f766e; margin-top: 0;">OSAS Notification</h2>
      <p style="white-space: pre-line; font-size: 15px;">${body}</p>
      <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
      <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">Office of Student Affairs and Services (OSAS) • Official System Communication</p>
    </div>`,
    text: body,
  }).catch((err) => console.warn('[triggerSimulatedEmail] Error:', err));
}

export function sendNotification(
  userId: string,
  title: string,
  message: string,
  type: SystemNotification['type'],
  linkModule?: string
): void {
  const notifs = getStoredData<SystemNotification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  const newNotif: SystemNotification = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userId,
    title,
    message,
    type,
    isRead: false,
    createdAt: new Date().toISOString(),
    linkModule,
  };
  setStoredData(STORAGE_KEYS.NOTIFICATIONS, [newNotif, ...notifs]);
}

export function addNotification(params: { userId: string; title: string; message: string; type: SystemNotification['type']; linkModule?: string }): void {
  sendNotification(params.userId, params.title, params.message, params.type, params.linkModule);
}

export function getNotifications(userId: string, role: string): SystemNotification[] {
  const notifs = getStoredData<SystemNotification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  return notifs.filter((n) => n.userId === userId || (role === 'ADMIN' && n.userId === 'ADMIN'));
}

export function markNotificationsRead(userId: string, role: string): void {
  const notifs = getStoredData<SystemNotification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  const updated = notifs.map((n) => {
    if (n.userId === userId || (role === 'ADMIN' && n.userId === 'ADMIN')) {
      return { ...n, isRead: true };
    }
    return n;
  });
  setStoredData(STORAGE_KEYS.NOTIFICATIONS, updated);
}

export function markNotificationAsRead(id: string): void {
  const notifs = getStoredData<SystemNotification[]>(STORAGE_KEYS.NOTIFICATIONS, []);
  const updated = notifs.map((n) => (n.id === id ? { ...n, isRead: true } : n));
  setStoredData(STORAGE_KEYS.NOTIFICATIONS, updated);
}

// --- USER & AUTH API ---
export function getUsers(): User[] {
  return getStoredData<User[]>(STORAGE_KEYS.USERS, []);
}

export function getCurrentUser(): User | null {
  return getStoredData<User | null>(STORAGE_KEYS.CURRENT_USER, null);
}

export function setCurrentUser(user: User | null): void {
  setStoredData(STORAGE_KEYS.CURRENT_USER, user);
}

export function updateUserProfile(userId: string, updates: Partial<User>): User | null {
  const users = getUsers();
  let updatedUser: User | null = null;
  const newUsers = users.map((u) => {
    if (u.id === userId) {
      updatedUser = { ...u, ...updates };
      return updatedUser;
    }
    return u;
  });
  setStoredData(STORAGE_KEYS.USERS, newUsers);

  const cur = getCurrentUser();
  if (cur && cur.id === userId && updatedUser) {
    setCurrentUser(updatedUser);
  }

  logActivity('Update Profile', 'Account Management', updatedUser ? (updatedUser as User).fullName : userId, 'User updated profile information / avatar photo.');
  return updatedUser;
}

export function toggleUserSuspension(userId: string, adminName: string): boolean {
  const users = getUsers();
  let nextStatus = false;
  let targetName = '';
  const newUsers = users.map((u) => {
    if (u.id === userId || u.studentId === userId) {
      nextStatus = !u.isSuspended;
      targetName = u.fullName;
      return { ...u, isSuspended: nextStatus };
    }
    return u;
  });
  setStoredData(STORAGE_KEYS.USERS, newUsers);
  logActivity(
    nextStatus ? 'Suspend Account' : 'Reactivate Account',
    'Student Management',
    adminName,
    `Admin ${nextStatus ? 'SUSPENDED' : 'REACTIVATED'} student account for ${targetName} (${userId}).`
  );
  return nextStatus;
}

export function registerStudentAccount(
  data: {
    studentId: string;
    fullName: string;
    email: string;
    address?: string;
    permanentAddress?: string;
    contactNumber?: string;
    yearLevel: string;
    course: string;
    oneTimePassword: string;
  },
  adminName: string
): User {
  const users = getUsers();
  const addressVal = data.permanentAddress || data.address || '';
  const newUser: User = {
    id: `stud-${Date.now()}`,
    studentId: data.studentId,
    fullName: data.fullName,
    email: data.email,
    address: addressVal,
    permanentAddress: addressVal,
    contactNumber: data.contactNumber,
    role: 'STUDENT',
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.fullName)}`,
    yearLevel: data.yearLevel,
    course: data.course,
    oneTimePassword: data.oneTimePassword,
    createdAt: new Date().toISOString().split('T')[0],
  };

  setStoredData(STORAGE_KEYS.USERS, [...users, newUser]);

  // Dispatch Professional HTML Email to Student's Email via SMTP
  sendStudentRegistrationEmail(
    {
      id: newUser.id,
      studentId: data.studentId,
      name: data.fullName,
      email: data.email,
      course: data.course,
      yearLevel: data.yearLevel,
    },
    data.oneTimePassword
  ).catch((err) => console.warn('[Student Registration Email] Error:', err));

  // Send notification to newly registered student account
  addNotification({
    userId: data.studentId,
    title: 'Welcome to STU-SERVE Portal!',
    message: `Your student account (${data.studentId}) has been created. Your credentials were emailed to ${data.email}.`,
    type: 'SYSTEM',
  });

  logActivity('Register Student', 'Student Management', adminName, `Registered new student ${data.fullName} (${data.studentId}). Dispatch email sent with OTP.`);

  triggerSuccessTransaction('Student Account Created', `Rehistrado na si ${data.fullName} (${data.studentId}) at na-email na ang OTP credentials.`);

  return newUser;
}

export function deleteStudentRecord(studentIdOrId: string, deletedBy: string): void {
  const users = getUsers();
  const target = users.find((u) => u.id === studentIdOrId || u.studentId === studentIdOrId);
  if (target) {
    archiveItem('STUDENT_RECORD', target.id, `${target.fullName} (${target.studentId || target.email})`, target, deletedBy);
    const updated = users.filter((u) => u.id !== studentIdOrId && u.studentId !== studentIdOrId);
    setStoredData(STORAGE_KEYS.USERS, updated);
    triggerSuccessTransaction('Student Record Archived', `Nailipat sa Archive Vault ang record ni ${target.fullName}.`);
    logActivity('Delete Student Record', 'Student Management', deletedBy, `Archived student record of ${target.fullName}.`);
  }
}

export function createAdminAccount(
  data: { fullName: string; email: string; studentId?: string; oneTimePassword?: string },
  createdBy: string
): User {
  const users = getUsers();
  const newAdmin: User = {
    id: `admin-${Date.now()}`,
    studentId: data.studentId || `ADM-${Date.now().toString().slice(-4)}`,
    fullName: data.fullName,
    email: data.email,
    role: 'ADMIN',
    avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.fullName)}`,
    oneTimePassword: data.oneTimePassword,
    createdAt: new Date().toISOString().split('T')[0],
  };
  setStoredData(STORAGE_KEYS.USERS, [...users, newAdmin]);
  logActivity(
    'Create Admin Account',
    'System Settings',
    createdBy,
    `Created new Administrator account for ${data.fullName} (ID: ${newAdmin.studentId}, Email: ${data.email}).`
  );
  return newAdmin;
}

// --- ANNOUNCEMENT API ---
export function getAnnouncements(): Announcement[] {
  const list = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
  const todayStr = new Date().toISOString().split('T')[0];
  return list.filter((a) => !a.isArchived && (!a.expirationDate || a.expirationDate >= todayStr));
}

export function addAnnouncement(
  data: {
    title: string;
    content: string;
    category: Announcement['category'];
    expirationDate: string;
    imageUrl?: string;
    externalLink?: string;
    scholarshipId?: string;
    dormRoomId?: string;
    sendEmailNotification?: boolean;
  },
  postedBy: string
): Announcement {
  const list = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
  const newAnc: Announcement = {
    id: `anc-${Date.now()}`,
    title: data.title,
    content: data.content,
    category: data.category,
    createdAt: new Date().toISOString(),
    expirationDate: data.expirationDate,
    imageUrl: data.imageUrl,
    externalLink: data.externalLink,
    scholarshipId: data.scholarshipId,
    dormRoomId: data.dormRoomId,
    postedBy,
  };

  setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, [newAnc, ...list]);
  logActivity('Post Announcement', 'Announcements', postedBy, `Posted announcement "${data.title}" under ${data.category}.`);

  // Notify students
  sendNotification('ALL_STUDENTS', `New Announcement: ${data.title}`, data.content.substring(0, 100) + '...', 'ANNOUNCEMENT');

  // If checkbox was selected to send email to all students
  if (data.sendEmailNotification) {
    const students = getUsers().filter((u) => u.role === 'STUDENT' && u.email);
    const emails = students.map((s) => s.email);
    sendAnnouncementBroadcastEmail(newAnc, emails).catch((err) =>
      console.warn('[Announcement Broadcast Email] Error:', err)
    );
  }

  triggerSuccessTransaction('Announcement Posted', `Naitala at na-post na ang announcement "${data.title}".`);
  return newAnc;
}

export function updateAnnouncement(id: string, updates: Partial<Announcement>, updatedBy: string): void {
  const list = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
  const updated = list.map((a) => (a.id === id ? { ...a, ...updates } : a));
  setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, updated);
  triggerSuccessTransaction('Announcement Updated', `Na-update na ang announcement.`);
  logActivity('Update Announcement', 'Announcements', updatedBy, `Updated announcement ID ${id}.`);
}

export function deleteAnnouncement(id: string, deletedBy: string): void {
  const list = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
  const target = list.find((a) => a.id === id);
  if (target) {
    archiveItem('ANNOUNCEMENT', target.id, target.title, target, deletedBy);
    const updated = list.filter((a) => a.id !== id);
    setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, updated);
    triggerSuccessTransaction('Announcement Archived', `Nailipat na sa System Archive Vault ang announcement "${target.title}".`);
    logActivity('Delete Announcement', 'Announcements', deletedBy, `Archived announcement "${target.title}".`);
  }
}

export function archiveExpiredAnnouncements(): void {
  const list = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
  const now = new Date().toISOString().split('T')[0];
  let archivedCount = 0;
  list.forEach((a) => {
    if (a.expirationDate && a.expirationDate < now) {
      archiveItem('ANNOUNCEMENT', a.id, a.title, a, 'System Auto-Archive');
      archivedCount++;
    }
  });
  if (archivedCount > 0) {
    const active = list.filter((a) => !a.expirationDate || a.expirationDate >= now);
    setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, active);
  }
}

// --- SAFETY REPORTS API ---
export function getSafetyReports(): SafetyReport[] {
  return getStoredData<SafetyReport[]>(STORAGE_KEYS.SAFETY_REPORTS, []);
}

export function submitSafetyReport(
  data: {
    studentId: string;
    studentName: string;
    isAnonymous: boolean;
    description: string;
    involvedPersons: string;
    location: string;
    evidenceUrl?: string;
  },
  adminEmail: string = 'admin@osas.edu'
): SafetyReport {
  const list = getSafetyReports();
  const newReport: SafetyReport = {
    id: `sr-${Date.now()}`,
    studentId: data.isAnonymous ? 'ANONYMOUS' : data.studentId,
    studentName: data.isAnonymous ? 'Anonymous Student' : data.studentName,
    isAnonymous: data.isAnonymous,
    description: data.description,
    involvedPersons: data.involvedPersons || 'N/A',
    location: data.location,
    evidenceUrl: data.evidenceUrl,
    reportedAt: new Date().toISOString(),
    status: 'REPORTED',
    isUrgent: true,
  };

  setStoredData(STORAGE_KEYS.SAFETY_REPORTS, [newReport, ...list]);

  // Dispatch Professional HTML Safety Email to Admin (arnoldviena@gmail.com) via SMTP
  sendSafetyReportAlertEmail(newReport).catch((err) =>
    console.warn('[Safety Report Alert Email] Error:', err)
  );

  sendNotification('ADMIN', `🚨 URGENT Safety Report from ${newReport.studentName}`, `Location: ${newReport.location} - ${newReport.description}`, 'SAFETY');

  triggerSuccessTransaction('Emergency Safety Report Submitted', 'Naisumite at na-email na sa Campus Security Admin ang iyong urgent safety report.');
  logActivity('Emergency Safety Report', 'Safety Reports', newReport.studentName, `Submitted urgent safety incident report at ${newReport.location}. Email sent to Admin.`);

  return newReport;
}

export function updateSafetyReportStatus(id: string, status: SafetyReportStatus, notes: string, updatedBy: string): void {
  const list = getSafetyReports();
  let updatedReportObj: SafetyReport | null = null;
  const updated = list.map((r) => {
    if (r.id === id) {
      updatedReportObj = { ...r, status, notes };
      return updatedReportObj;
    }
    return r;
  });
  setStoredData(STORAGE_KEYS.SAFETY_REPORTS, updated);

  if (updatedReportObj) {
    const rep = updatedReportObj as SafetyReport;
    if (!rep.isAnonymous && rep.studentId) {
      const users = getUsers();
      const studentUser = users.find((u) => u.studentId === rep.studentId || u.id === rep.studentId);
      if (studentUser?.email) {
        sendSafetyReportStatusUpdateEmail(rep, studentUser.email).catch((err) =>
          console.warn('[Safety Report Status Email] Error:', err)
        );
      }
    }
  }

  triggerSuccessTransaction('Safety Report Status Updated', `Ginawang ${status} ang status ng safety report.`);
  logActivity('Update Safety Report', 'Safety Reports', updatedBy, `Updated safety report ${id} status to ${status}.`);
}

// --- SCHOLARSHIP API ---
export function getScholarships(): Scholarship[] {
  return getStoredData<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, []).filter((s) => !s.isArchived);
}

export function addScholarship(
  data: {
    title: string;
    description: string;
    requirements: string;
    deadline: string;
    maxSlots: number;
    amount?: string;
    status: Scholarship['status'];
  },
  createdBy: string
): Scholarship {
  const list = getStoredData<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, []);
  const newSch: Scholarship = {
    id: `schol-${Date.now()}`,
    ...data,
    createdAt: new Date().toISOString().split('T')[0],
  };

  setStoredData(STORAGE_KEYS.SCHOLARSHIPS, [newSch, ...list]);

  const slotsText = data.maxSlots ? `${data.maxSlots} slots` : 'Unlimited slots';
  addAnnouncement(
    {
      title: `Scholarship Grant Opening: ${data.title} (${slotsText})`,
      content: `${data.description}\n\nAvailable Slots: ${data.maxSlots ? data.maxSlots : 'Unlimited'}\nRequirements:\n${data.requirements}\n\nDeadline: ${data.deadline}`,
      category: 'SCHOLARSHIP',
      expirationDate: data.deadline,
      scholarshipId: newSch.id,
    },
    createdBy
  );

  triggerSuccessTransaction('Scholarship Grant Created', `Naitatag ang scholarship grant "${data.title}".`);
  logActivity('Create Scholarship', 'Scholarships', createdBy, `Created scholarship "${data.title}". Auto-posted to student dashboard.`);
  return newSch;
}

export function updateScholarshipStatus(id: string, status: Scholarship['status'], updatedBy: string): void {
  const list = getScholarships();
  const updated = list.map((s) => (s.id === id ? { ...s, status } : s));
  setStoredData(STORAGE_KEYS.SCHOLARSHIPS, updated);
  triggerSuccessTransaction('Scholarship Grant Status Updated', `Ginawang ${status} ang status ng scholarship grant.`);
  logActivity('Update Scholarship Status', 'Scholarships', updatedBy, `Updated status of scholarship ${id} to ${status}.`);
}

export function deleteScholarship(id: string, deletedBy: string): void {
  const list = getStoredData<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, []);
  const target = list.find((s) => s.id === id);
  if (target) {
    archiveItem('SCHOLARSHIP', target.id, target.title, target, deletedBy);
    const updated = list.filter((s) => s.id !== id);
    setStoredData(STORAGE_KEYS.SCHOLARSHIPS, updated);

    // Also archive linked announcements so they disappear from Announcements module & Student Dashboard
    const announcements = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const linkedAncs = announcements.filter((a) => a.scholarshipId === id);
    linkedAncs.forEach((anc) => {
      archiveItem('ANNOUNCEMENT', anc.id, anc.title, anc, deletedBy);
    });
    const remainingAncs = announcements.filter((a) => a.scholarshipId !== id);
    setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, remainingAncs);

    triggerSuccessTransaction('Scholarship Archived', `Nailipat na sa System Archive Vault ang scholarship "${target.title}".`);
    logActivity('Delete Scholarship', 'Scholarships', deletedBy, `Archived scholarship "${target.title}".`);
  }
}

export function getScholarshipApplications(): ScholarshipApplication[] {
  return getStoredData<ScholarshipApplication[]>(STORAGE_KEYS.SCHOLARSHIP_APPS, []);
}

export function applyScholarship(
  scholarshipId: string,
  scholarshipTitle: string,
  student: User,
  attachmentUrl?: string,
  attachmentName?: string
): ScholarshipApplication {
  const apps = getScholarshipApplications();
  const existing = apps.find((a) => a.scholarshipId === scholarshipId && a.studentId === (student.studentId || student.id));
  if (existing) {
    return existing;
  }

  // Check slot limit
  const scholarships = getScholarships();
  const grant = scholarships.find((s) => s.id === scholarshipId);
  if (grant) {
    const approvedCount = apps.filter((a) => a.scholarshipId === scholarshipId && a.status === 'ACCEPTED').length;
    if (approvedCount >= grant.maxSlots) {
      triggerSuccessTransaction('Slots Full', `Puno na ang slot (${grant.maxSlots}/${grant.maxSlots}) para sa scholarship na ito.`);
      throw new Error('Scholarship slots are already full.');
    }
  }

  const newApp: ScholarshipApplication = {
    id: `sapp-${Date.now()}`,
    scholarshipId,
    scholarshipTitle,
    studentId: student.studentId || student.id,
    studentName: student.fullName,
    studentEmail: student.email,
    course: student.course || 'N/A',
    yearLevel: student.yearLevel || 'N/A',
    appliedAt: new Date().toISOString(),
    status: 'PENDING',
    attachmentUrl,
    attachmentName,
  };

  setStoredData(STORAGE_KEYS.SCHOLARSHIP_APPS, [newApp, ...apps]);

  sendNotification('ADMIN', `New Scholarship Application`, `${student.fullName} applied for ${scholarshipTitle}`, 'SCHOLARSHIP');

  // Dispatch email notification to Admin and confirmation to Student
  sendScholarshipApplicationAlertEmail(newApp, student).catch((err) =>
    console.warn('[Scholarship Application Email] Error:', err)
  );

  triggerSuccessTransaction('Scholarship Application Submitted', `Naisumite na ang iyong aplikasyon para sa "${scholarshipTitle}".`);
  logActivity('Scholarship Application', 'Scholarships', student.fullName, `Applied for scholarship "${scholarshipTitle}".`);
  return newApp;
}

export function updateScholarshipAppStatus(id: string, status: ApplicationStatus, notes: string, reviewedBy: string): void {
  const apps = getScholarshipApplications();
  let targetApp: ScholarshipApplication | null = null;

  const updated = apps.map((a) => {
    if (a.id === id) {
      targetApp = { ...a, status, adminNotes: notes };
      return targetApp;
    }
    return a;
  });

  setStoredData(STORAGE_KEYS.SCHOLARSHIP_APPS, updated);

  if (targetApp) {
    const app = targetApp as ScholarshipApplication;

    // Note: Rejected scholarship applications remain in the list as REJECTED until the admin explicitly clicks "Archive".
    sendNotification(
      app.studentId,
      `Scholarship Application Update`,
      `Your application for "${app.scholarshipTitle}" has been ${status.toLowerCase()}.`,
      'SCHOLARSHIP'
    );

    // Dispatch email notification to student on status update
    if (status === 'ACCEPTED' || status === 'REJECTED') {
      const studentEmail = app.studentEmail || getUsers().find((u) => u.studentId === app.studentId || u.id === app.studentId)?.email;
      sendScholarshipStatusEmail(app, status, notes, studentEmail, app.studentName).catch((err) =>
        console.warn('[Scholarship Status Email] Error:', err)
      );
    }
  }

  triggerSuccessTransaction('Scholarship Application Reviewed', `Ginawang ${status} ang application ni ${targetApp?.studentName}.`);
  logActivity('Review Scholarship App', 'Scholarships', reviewedBy, `Updated scholarship app ${id} status to ${status}.`);
}

// --- APPOINTMENT API ---
export const APPOINTMENT_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000; // 1 Week Expiration

export function checkAndArchiveExpiredAppointments(): void {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  const now = Date.now();
  let hasExpired = false;
  const activeList: Appointment[] = [];

  list.forEach((app) => {
    if (app.status === 'COMPLETED' && app.completedAt && !app.isArchived) {
      const completedTime = new Date(app.completedAt).getTime();
      if (!isNaN(completedTime) && now - completedTime >= APPOINTMENT_EXPIRATION_MS) {
        archiveItem(
          'EXPIRED_APPOINTMENT',
          app.id,
          `Expired Completed Appointment - ${app.studentName} (${app.preferredDate || 'N/A'})`,
          { ...app, isArchived: true, expiredAt: new Date().toISOString() },
          'System Auto-Expire (1 Week Policy)'
        );
        hasExpired = true;
        return;
      }
    }
    activeList.push(app);
  });

  if (hasExpired) {
    setStoredData(STORAGE_KEYS.APPOINTMENTS, activeList);
  }
}

export function getAppointments(_role?: 'ADMIN' | 'STUDENT'): Appointment[] {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  const now = Date.now();
  // Return all active non-expired appointments for both Admin and Student
  return list.filter((a) => {
    if (a.isArchived) return false;
    if (a.status === 'COMPLETED' && a.completedAt) {
      const completedTime = new Date(a.completedAt).getTime();
      if (!isNaN(completedTime) && now - completedTime >= APPOINTMENT_EXPIRATION_MS) {
        return false;
      }
    }
    return true;
  });
}

export function createAppointment(
  student: User,
  description: string,
  preferredDate: string,
  preferredTime: string
): Appointment {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  const newApp: Appointment = {
    id: `app-${Date.now()}`,
    studentId: student.studentId || student.id,
    studentName: student.fullName,
    studentEmail: student.email,
    description,
    preferredDate,
    preferredTime,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
    adminMarkedDone: false,
    studentMarkedDone: false,
    updatedAt: Date.now(),
  };

  setStoredData(STORAGE_KEYS.APPOINTMENTS, [newApp, ...list]);

  sendNotification('ADMIN', `New Appointment Request`, `${student.fullName} requested counseling/appointment on ${preferredDate} at ${preferredTime}.`, 'APPOINTMENT');

  // Dispatch email notification to Admin & confirmation to Student
  sendAppointmentCreatedEmail(newApp, student).catch((err) =>
    console.warn('[Appointment Created Email] Error:', err)
  );

  logActivity('Request Appointment', 'Appointments', student.fullName, `Requested OSAS appointment on ${preferredDate} (${preferredTime}).`);
  return newApp;
}

export const saveAppointment = createAppointment;

export function updateAppointmentByAdmin(
  id: string,
  status: AppointmentStatus,
  adminPreferredDate?: string,
  adminPreferredTime?: string,
  adminNotes?: string,
  adminName: string = 'Admin'
): void {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  let target: Appointment | null = null;

  const updated = list.map((a) => {
    if (a.id === id) {
      target = {
        ...a,
        status,
        completedAt: status === 'COMPLETED' ? (a.completedAt || new Date().toISOString()) : a.completedAt,
        adminPreferredDate: adminPreferredDate !== undefined ? adminPreferredDate : a.adminPreferredDate,
        adminPreferredTime: adminPreferredTime !== undefined ? adminPreferredTime : a.adminPreferredTime,
        adminNotes: adminNotes !== undefined ? adminNotes : a.adminNotes,
        updatedAt: Date.now(),
      };
      return target;
    }
    return a;
  });

  setStoredData(STORAGE_KEYS.APPOINTMENTS, updated);

  if (target) {
    const app = target as Appointment;
    const msg =
      status === 'RESCHEDULED'
        ? `Admin proposed new appointment date: ${adminPreferredDate} at ${adminPreferredTime}`
        : status === 'REJECTED'
        ? `Your appointment request has been declined by OSAS Admin.`
        : status === 'APPROVED'
        ? `Your appointment request has been approved by OSAS Admin.`
        : `Your appointment request status has been updated to ${status}.`;

    sendNotification(app.studentId, `Appointment Status Updated`, msg, 'APPOINTMENT');

    // Dispatch status email to student
    if (status === 'APPROVED' || status === 'RESCHEDULED' || status === 'REJECTED') {
      const studentEmail = app.studentEmail || getUsers().find((u) => u.studentId === app.studentId || u.id === app.studentId)?.email;
      sendAppointmentStatusEmail(app, status, studentEmail, app.studentName, adminNotes).catch((err) =>
        console.warn('[Appointment Status Email] Error:', err)
      );
    }

    if (status === 'APPROVED') {
      triggerSuccessTransaction('Appointment Approved', `Naaprubahan ang appointment schedule ni ${app.studentName}.`);
    } else if (status === 'REJECTED') {
      triggerSuccessTransaction('Appointment Rejected', `Nai-reject ang appointment request ni ${app.studentName}.`);
    } else if (status === 'RESCHEDULED') {
      triggerSuccessTransaction('Appointment Rescheduled', `Nai-reschedule ang appointment sa ${adminPreferredDate} @ ${adminPreferredTime}.`);
    }
  }

  logActivity('Update Appointment', 'Appointments', adminName, `Updated appointment ${id} to ${status}.`);
}

export const updateAppointmentStatus = updateAppointmentByAdmin;

export function markAppointmentDoneByAdmin(id: string, adminName: string): void {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  let studentIdToNotify = '';
  let isBothDone = false;
  let finishedApp: Appointment | null = null;

  const updated = list.map((a) => {
    if (a.id === id) {
      studentIdToNotify = a.studentId;
      const isStudentDone = a.studentMarkedDone || false;
      const finalStatus: AppointmentStatus = isStudentDone ? 'COMPLETED' : 'DONE_ADMIN';
      isBothDone = finalStatus === 'COMPLETED';
      const res = {
        ...a,
        adminMarkedDone: true,
        status: finalStatus,
        completedAt: finalStatus === 'COMPLETED' ? (a.completedAt || new Date().toISOString()) : a.completedAt,
        updatedAt: Date.now(),
      };
      if (isBothDone) finishedApp = res;
      return res;
    }
    return a;
  });
  setStoredData(STORAGE_KEYS.APPOINTMENTS, updated);

  if (studentIdToNotify) {
    if (isBothDone) {
      sendNotification(studentIdToNotify, `Appointment Fully Completed!`, `Both Admin and Student have marked the appointment as Done.`, 'APPOINTMENT');
      sendNotification('ADMIN', `Appointment Fully Completed!`, `Appointment with Student ID ${studentIdToNotify} is completed.`, 'APPOINTMENT');
      triggerSuccessTransaction('Appointment Fully Completed!', 'Parehong nakapag-mark done si Admin at Student. Kumpleto na ang transaksyon.');

      if (finishedApp) {
        const studentEmail = (finishedApp as Appointment).studentEmail || getUsers().find((u) => u.studentId === studentIdToNotify || u.id === studentIdToNotify)?.email;
        sendAppointmentStatusEmail(finishedApp, 'COMPLETED', studentEmail, (finishedApp as Appointment).studentName).catch((err) =>
          console.warn('[Appointment Completed Email] Error:', err)
        );
      }
    } else {
      sendNotification(studentIdToNotify, `Appointment Marked Done by Admin`, `Admin ${adminName} has marked your appointment task step as Done. Please confirm and mark done when completed.`, 'APPOINTMENT');
      triggerSuccessTransaction('Marked Done (Pending Student)', 'Nai-mark done mo na bilang Admin. Naghihintay ng confirmation mula kay Student.');
    }
  }

  logActivity('Mark Appointment Done', 'Appointments', adminName, `Admin marked appointment ${id} as Done.`);
}

export function markAppointmentDoneByStudent(id: string, studentName: string): void {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  let studentIdVal = '';
  let isBothDone = false;
  let finishedApp: Appointment | null = null;

  const updated = list.map((a) => {
    if (a.id === id) {
      studentIdVal = a.studentId;
      const isAdminDone = a.adminMarkedDone || false;
      const finalStatus: AppointmentStatus = isAdminDone ? 'COMPLETED' : 'DONE_STUDENT';
      isBothDone = finalStatus === 'COMPLETED';
      const res = {
        ...a,
        studentMarkedDone: true,
        status: finalStatus,
        completedAt: finalStatus === 'COMPLETED' ? (a.completedAt || new Date().toISOString()) : a.completedAt,
        updatedAt: Date.now(),
      };
      if (isBothDone) finishedApp = res;
      return res;
    }
    return a;
  });
  setStoredData(STORAGE_KEYS.APPOINTMENTS, updated);

  if (isBothDone) {
    sendNotification(studentIdVal, `Appointment Fully Completed!`, `Both Admin and Student have marked the appointment as Done.`, 'APPOINTMENT');
    sendNotification('ADMIN', `Appointment Fully Completed!`, `Student ${studentName} (${studentIdVal}) has confirmed completion of appointment.`, 'APPOINTMENT');
    triggerSuccessTransaction('Appointment Fully Completed!', 'Nai-confirm mo na ang appointment. Kumpleto na ang counseling session!');

    if (finishedApp) {
      const studentEmail = (finishedApp as Appointment).studentEmail || getUsers().find((u) => u.studentId === studentIdVal || u.id === studentIdVal)?.email;
      sendAppointmentStatusEmail(finishedApp, 'COMPLETED', studentEmail, (finishedApp as Appointment).studentName).catch((err) =>
        console.warn('[Appointment Completed Email] Error:', err)
      );
    }
  } else {
    sendNotification('ADMIN', `Appointment Marked Done by Student`, `Student ${studentName} marked their appointment task step as Done.`, 'APPOINTMENT');
    triggerSuccessTransaction('Marked Done (Pending Admin)', 'Nai-mark done mo na ang appointment. Naghihintay ng verification mula kay Admin.');
  }

  logActivity('Mark Appointment Done', 'Appointments', studentName, `Student marked appointment ${id} as Done.`);
}

export function reApproveAppointment(id: string, adminName: string): void {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  let studentIdVal = '';
  let targetApp: Appointment | null = null;
  const updated = list.map((a) => {
    if (a.id === id) {
      studentIdVal = a.studentId;
      targetApp = {
        ...a,
        status: 'APPROVED' as AppointmentStatus,
        adminNotes: a.adminNotes ? `${a.adminNotes} (Re-approved by Admin)` : 'Re-approved by Admin',
        updatedAt: Date.now(),
      };
      return targetApp;
    }
    return a;
  });
  setStoredData(STORAGE_KEYS.APPOINTMENTS, updated);
  if (studentIdVal) {
    sendNotification(studentIdVal, 'Appointment Re-Approved!', `Your previously rejected appointment request has been re-approved by OSAS Admin.`, 'APPOINTMENT');
    if (targetApp) {
      const app = targetApp as Appointment;
      const studentEmail = app.studentEmail || getUsers().find((u) => u.studentId === studentIdVal || u.id === studentIdVal)?.email;
      sendAppointmentStatusEmail(app, 'APPROVED', studentEmail, app.studentName, 'Re-approved by Admin').catch((err) =>
        console.warn('[Appointment Re-approved Email] Error:', err)
      );
    }
  }
  triggerSuccessTransaction('Appointment Re-Approved', 'Ang appointment ay matagumpay na naibalik at naaprubahan.');
  logActivity('Re-approve Appointment', 'Appointments', adminName, `Re-approved appointment ${id}.`);
}

export function archiveAppointment(id: string, adminName: string): void {
  const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
  const target = list.find((a) => a.id === id);
  if (!target) return;

  const updated = list.filter((a) => a.id !== id);
  setStoredData(STORAGE_KEYS.APPOINTMENTS, updated);

  const archiveType: ArchiveItem['type'] = target.status === 'COMPLETED' ? 'EXPIRED_APPOINTMENT' : 'APPOINTMENT';
  const prefix = target.status === 'COMPLETED' ? 'Completed Appointment' : 'Appointment';

  archiveItem(
    archiveType,
    target.id,
    `${prefix}: ${target.studentName} (${target.preferredDate || 'N/A'})`,
    { ...target, isArchived: true },
    adminName
  );

  triggerSuccessTransaction('Archived!', `Inilipat ang appointment ni "${target.studentName}" sa System Settings Archive Vault.`);
  logActivity('Archive Appointment', 'Appointments', adminName, `Archived appointment ${id} for ${target.studentName}.`);
}

// --- DISCIPLINARY REPORTS API ---
export function getDisciplinaryReports(): DisciplinaryReport[] {
  return getStoredData<DisciplinaryReport[]>(STORAGE_KEYS.DISCIPLINARY_REPORTS, []);
}

export function submitDisciplinaryReport(
  data: {
    reportedStudentName: string;
    reportedStudentId?: string;
    reportedStudentCourse?: string;
    reportedStudentYearLevel?: string;
    incidentType: string;
    description: string;
    location: string;
    reporterRole?: string;
    isAnonymousReporter?: boolean;
    actionTaken?: string;
    actionTakenOther?: string;
    evidenceFileName?: string;
    evidenceUrl?: string;
    contactNumber?: string;
    declarationAccepted: boolean;
  },
  reporterUser: User
): DisciplinaryReport {
  const reports = getDisciplinaryReports();
  const isAnonymous = Boolean(data.isAnonymousReporter || data.reporterRole === 'Anonymous Reporter');
  const reporterStudentId = isAnonymous ? 'ANONYMOUS' : (reporterUser.studentId || reporterUser.id);
  const reporterName = isAnonymous ? 'Anonymous Reporter' : reporterUser.fullName;
  const reporterCourse = isAnonymous ? 'N/A' : (reporterUser.course || 'N/A');
  const reporterYearLevel = isAnonymous ? 'N/A' : (reporterUser.yearLevel || 'N/A');
  const reporterContactNumber = isAnonymous ? '' : (data.contactNumber || reporterUser.contactNumber || '');

  const newReport: DisciplinaryReport = {
    id: `drep-${Date.now()}`,
    reporterStudentId,
    reporterName,
    reporterRole: data.reporterRole || 'Student',
    isAnonymousReporter: isAnonymous,
    reporterCourse,
    reporterYearLevel,
    reporterContactNumber,
    reportedStudentName: data.reportedStudentName,
    reportedStudentId: data.reportedStudentId || '',
    reportedStudentCourse: data.reportedStudentCourse || '',
    reportedStudentYearLevel: data.reportedStudentYearLevel || '',
    incidentType: data.incidentType,
    description: data.description,
    location: data.location,
    actionTaken: data.actionTaken,
    actionTakenOther: data.actionTakenOther,
    evidenceFileName: data.evidenceFileName,
    evidenceUrl: data.evidenceUrl,
    submittedAt: new Date().toISOString(),
    status: 'SUBMITTED',
    declarationAccepted: data.declarationAccepted,
  };

  setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, [newReport, ...reports]);

  sendNotification(
    'ADMIN',
    `New Disciplinary Report: ${data.incidentType}`,
    `${reporterName} reported ${data.reportedStudentName} for "${data.incidentType}" at ${data.location}.`,
    'SYSTEM',
    'disciplinary'
  );

  // Dispatch email notification to OSAS Admin & confirmation to Reporter
  sendDisciplinaryReportAlertEmail(newReport).catch((err) =>
    console.warn('[Disciplinary Report Alert Email] Error:', err)
  );

  triggerSuccessTransaction(
    'Disciplinary Report Submitted',
    'Naisumite na ang iyong incident report sa OSAS Administration. Ito ay dadaan sa masusing pagsusuri at imbestigasyon.'
  );

  logActivity(
    'Submit Disciplinary Report',
    'Disciplinary Records',
    reporterName,
    `Submitted incident report against "${data.reportedStudentName}" for ${data.incidentType} at ${data.location}.`
  );

  return newReport;
}

export function updateDisciplinaryReportStatus(
  id: string,
  status: DisciplinaryReportStatus,
  investigationNotes: string,
  updatedBy: string
): void {
  const reports = getDisciplinaryReports();
  let targetReport: DisciplinaryReport | null = null;
  const updated = reports.map((r) => {
    if (r.id === id) {
      targetReport = {
        ...r,
        status,
        investigationNotes: investigationNotes !== undefined ? investigationNotes : r.investigationNotes,
      };
      return targetReport;
    }
    return r;
  });

  setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, updated);

  if (targetReport) {
    const rep = targetReport as DisciplinaryReport;
    if (!rep.isAnonymousReporter && rep.reporterStudentId !== 'ANONYMOUS') {
      sendNotification(
        rep.reporterStudentId,
        `Disciplinary Report Status Updated`,
        `Your submitted incident report regarding "${rep.reportedStudentName}" is now ${status.replace('_', ' ')}.`,
        'SYSTEM',
        'disciplinary'
      );
    }
  }

  triggerSuccessTransaction('Report Status Updated', `Updated report status to ${status}.`);
  logActivity('Update Disciplinary Report', 'Disciplinary Records', updatedBy, `Updated report ${id} status to ${status}.`);
}

export function createDisciplinaryRecordFromReport(
  reportId: string,
  recordData: {
    studentId: string;
    studentName: string;
    course?: string;
    yearLevel?: string;
    offenseType: string;
    description: string;
    sanction: string;
    reportedBy?: string;
    actionTaken?: string;
    actionTakenOther?: string;
    startDate?: string;
    completionDate?: string;
    status?: 'SANCTIONED' | 'COMPLETED';
    remarks?: string;
  },
  adminName: string
): DisciplinaryRecord {
  const newRec = addDisciplinaryRecord(
    {
      studentId: recordData.studentId,
      studentName: recordData.studentName,
      course: recordData.course,
      yearLevel: recordData.yearLevel,
      offenseType: recordData.offenseType,
      description: recordData.description,
      sanction: recordData.sanction,
      reportedBy: recordData.reportedBy,
      actionTaken: recordData.actionTaken,
      actionTakenOther: recordData.actionTakenOther,
      status: recordData.status || 'SANCTIONED',
    },
    adminName
  );

  // Link back to record with extended fields
  const records = getDisciplinaryRecords();
  const updatedRecords = records.map((r) => {
    if (r.id === newRec.id) {
      return {
        ...r,
        reportId,
        startDate: recordData.startDate,
        completionDate: recordData.completionDate,
        remarks: recordData.remarks,
      };
    }
    return r;
  });
  setStoredData(STORAGE_KEYS.DISCIPLINARY, updatedRecords);

  // Update the report status to SANCTIONED and attach linked record
  const reports = getDisciplinaryReports();
  const updatedReports = reports.map((rep) => {
    if (rep.id === reportId) {
      return {
        ...rep,
        status: 'SANCTIONED' as DisciplinaryReportStatus,
        linkedRecordId: newRec.id,
        investigationNotes: rep.investigationNotes
          ? `${rep.investigationNotes}\n[OFFICIAL RECORD CREATED]: Sanction applied (${recordData.sanction})`
          : `[OFFICIAL RECORD CREATED]: Sanction applied (${recordData.sanction})`,
      };
    }
    return rep;
  });
  setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, updatedReports);

  triggerSuccessTransaction(
    'Disciplinary Record Created',
    `Official violation record created for ${recordData.studentName}. Saved to Disciplinary Records and student notified.`
  );

  return newRec;
}

export function archiveDisciplinaryReport(id: string, archivedBy: string): void {
  const reports = getDisciplinaryReports();
  const target = reports.find((r) => r.id === id);
  if (target) {
    archiveItem(
      'DISCIPLINARY_REPORT',
      target.id,
      `Disciplinary Report: ${target.reportedStudentName} (${target.incidentType})`,
      target,
      archivedBy
    );
    const updated = reports.filter((r) => r.id !== id);
    setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, updated);
    triggerSuccessTransaction('Report Archived', 'Ang Disciplinary Report ay inilipat na sa System Archive Vault.');
    logActivity('Archive Disciplinary Report', 'Disciplinary Records', archivedBy, `Archived report against ${target.reportedStudentName}.`);
  }
}

// --- DISCIPLINARY RECORDS API ---
export function getDisciplinaryRecords(role?: 'ADMIN' | 'STUDENT'): DisciplinaryRecord[] {
  const all = getStoredData<DisciplinaryRecord[]>(STORAGE_KEYS.DISCIPLINARY, []);
  if (role === 'STUDENT') {
    return all;
  }
  return all.filter((rec) => !rec.isArchivedByAdmin);
}

export function addDisciplinaryRecord(
  data: {
    studentId: string;
    studentName: string;
    course?: string;
    yearLevel?: string;
    offenseType: string;
    description: string;
    sanction: string;
    reportedBy?: string;
    actionTaken?: string;
    actionTakenOther?: string;
    status?: 'SANCTIONED' | 'COMPLETED';
  },
  issuedBy: string
): DisciplinaryRecord {
  const list = getDisciplinaryRecords();
  const newRec: DisciplinaryRecord = {
    id: `disc-${Date.now()}`,
    studentId: data.studentId,
    studentName: data.studentName,
    course: data.course || '',
    yearLevel: data.yearLevel || '',
    offenseType: data.offenseType,
    description: data.description,
    sanction: data.sanction,
    reportedBy: data.reportedBy || 'OSAS Officer',
    actionTaken: data.actionTaken || 'Verbal Warning Issued',
    actionTakenOther: data.actionTakenOther,
    dateLogged: new Date().toISOString().split('T')[0],
    issuedBy,
    status: data.status || 'SANCTIONED',
  };

  setStoredData(STORAGE_KEYS.DISCIPLINARY, [newRec, ...list]);

  sendNotification(data.studentId, `New Disciplinary Record Notice`, `Offense logged: ${data.offenseType}. Sanction: ${data.sanction}`, 'SYSTEM');

  // Dispatch official notice email to Student
  const studentEmail = getUsers().find((u) => u.studentId === data.studentId || u.id === data.studentId)?.email;
  sendDisciplinaryRecordNoticeEmail(newRec, studentEmail).catch((err) =>
    console.warn('[Disciplinary Record Notice Email] Error:', err)
  );

  logActivity('Log Disciplinary Record', 'Disciplinary Records', issuedBy, `Logged violation against Student ID ${data.studentId}.`);
  return newRec;
}

export function updateDisciplinaryStatus(id: string, status: 'SANCTIONED' | 'COMPLETED', updatedBy: string): void {
  const list = getDisciplinaryRecords();
  const updated = list.map((rec) => {
    if (rec.id === id) {
      return { ...rec, status };
    }
    return rec;
  });
  setStoredData(STORAGE_KEYS.DISCIPLINARY, updated);
  triggerSuccessTransaction('Disciplinary Record Updated', `Status updated to ${status}.`);
  logActivity('Update Disciplinary Status', 'Disciplinary Records', updatedBy, `Updated status of record ${id} to ${status}.`);
}

export function deleteDisciplinaryRecord(id: string, deletedBy: string): void {
  const list = getStoredData<DisciplinaryRecord[]>(STORAGE_KEYS.DISCIPLINARY, []);
  const target = list.find((rec) => rec.id === id);
  if (target) {
    archiveItem('DISCIPLINARY', target.id, `Disciplinary Record - ${target.studentName} (${target.offenseType})`, target, deletedBy);
    const updated = list.map((rec) => {
      if (rec.id === id) {
        return { ...rec, isArchivedByAdmin: true };
      }
      return rec;
    });
    setStoredData(STORAGE_KEYS.DISCIPLINARY, updated);
    triggerSuccessTransaction('Disciplinary Record Archived', `Record for ${target.studentName} has been archived in System Settings.`);
    logActivity('Delete Disciplinary Record', 'Disciplinary Records', deletedBy, `Archived record of ${target.studentName}.`);
  }
}

// --- INTERVENTION RECORDS API ---
export function getInterventionRecords(role?: 'ADMIN' | 'STUDENT'): InterventionRecord[] {
  const all = getStoredData<InterventionRecord[]>(STORAGE_KEYS.INTERVENTIONS, []);
  return all.filter((rec) => !rec.isArchived);
}

export function addInterventionRecord(
  data: Omit<InterventionRecord, 'id' | 'createdAt' | 'createdBy' | 'isArchived'>,
  createdBy: string
): InterventionRecord {
  const list = getStoredData<InterventionRecord[]>(STORAGE_KEYS.INTERVENTIONS, []);
  const newRec: InterventionRecord = {
    ...data,
    id: `intv-${Date.now()}`,
    createdAt: new Date().toISOString(),
    createdBy,
    isArchived: false,
  };

  setStoredData(STORAGE_KEYS.INTERVENTIONS, [newRec, ...list]);

  sendNotification(
    data.studentId,
    `Student Intervention Case Logged`,
    `A student intervention record (${data.reasons.join(', ')}) was officially logged by OSAS.`,
    'SYSTEM',
    'intervention'
  );

  triggerSuccessTransaction(
    'Intervention Record Saved',
    `Matagumpay na naitala ang Intervention Case para kay ${data.studentName} (${data.studentId}).`
  );

  logActivity(
    'Save Intervention Record',
    'Intervention',
    createdBy,
    `Created intervention record for student ${data.studentName} (${data.studentId}) referred by ${data.referredBy}.`
  );

  return newRec;
}

export function updateInterventionRecord(
  id: string,
  updates: Partial<InterventionRecord>,
  updatedBy: string
): void {
  const list = getStoredData<InterventionRecord[]>(STORAGE_KEYS.INTERVENTIONS, []);
  let targetName = '';
  const updated = list.map((rec) => {
    if (rec.id === id) {
      targetName = rec.studentName;
      return { ...rec, ...updates };
    }
    return rec;
  });
  setStoredData(STORAGE_KEYS.INTERVENTIONS, updated);
  triggerSuccessTransaction('Intervention Record Updated', `Intervention details for ${targetName || 'student'} updated successfully.`);
  logActivity('Update Intervention Record', 'Intervention', updatedBy, `Updated intervention record ${id} for ${targetName}.`);
}

export function archiveInterventionRecord(id: string, archivedBy: string): void {
  const list = getStoredData<InterventionRecord[]>(STORAGE_KEYS.INTERVENTIONS, []);
  const target = list.find((rec) => rec.id === id);
  if (target) {
    archiveItem(
      'INTERVENTION',
      target.id,
      `Intervention Record - ${target.studentName} (${target.studentId})`,
      target,
      archivedBy
    );
    const updated = list.filter((rec) => rec.id !== id);
    setStoredData(STORAGE_KEYS.INTERVENTIONS, updated);
    triggerSuccessTransaction('Intervention Record Archived', `Ang Intervention Record ni ${target.studentName} ay inilipat na sa System Settings Archive Vault.`);
    logActivity('Archive Intervention Record', 'Intervention', archivedBy, `Archived intervention record for ${target.studentName} (${target.studentId}).`);
  }
}

// --- DORMITORY API ---
export function getDormRooms(): DormRoom[] {
  return getStoredData<DormRoom[]>(STORAGE_KEYS.DORM_ROOMS, []).filter((r) => !r.isArchived);
}

export function addDormRoom(
  data: {
    roomNumber: string;
    floor: string;
    capacity: number;
    gender: 'MALE' | 'FEMALE' | 'COED';
    wingType?: string;
  },
  createdBy: string
): DormRoom {
  const rooms = getDormRooms();
  const selectedWing = data.wingType && data.wingType.trim()
    ? data.wingType.trim()
    : (data.gender === 'MALE' ? 'Male Wing' : data.gender === 'FEMALE' ? 'Female Wing' : 'Co-Ed Wing');

  const newRoom: DormRoom = {
    id: `dorm-${Date.now()}`,
    roomNumber: data.roomNumber,
    floor: data.floor,
    capacity: data.capacity,
    gender: data.gender,
    wingType: selectedWing,
    occupiedCount: 0,
    status: 'AVAILABLE',
    residents: [],
  };

  setStoredData(STORAGE_KEYS.DORM_ROOMS, [...rooms, newRoom]);
  logActivity('Add Dorm Room', 'Dormitory', createdBy, `Added dorm room ${data.roomNumber} (${selectedWing}).`);
  return newRoom;
}

export function updateDormRoom(id: string, updates: Partial<DormRoom>, updatedBy: string): void {
  const rooms = getDormRooms();
  const updated = rooms.map((r) => (r.id === id ? { ...r, ...updates } : r));
  setStoredData(STORAGE_KEYS.DORM_ROOMS, updated);
  logActivity('Update Dorm Room', 'Dormitory', updatedBy, `Updated dorm room ${id}.`);
}

export function addResidentToRoom(roomId: string, studentId: string, studentName: string, contactNumber: string, addedBy: string): void {
  const rooms = getDormRooms();
  let assignedRoomNumber = '';
  const updated = rooms.map((room) => {
    if (room.id === roomId) {
      assignedRoomNumber = room.roomNumber;
      const residents = room.residents || [];
      const newRes = {
        id: `res-${Date.now()}`,
        studentId,
        studentName,
        assignedDate: new Date().toISOString().split('T')[0],
        contactNumber,
      };
      const newCount = residents.length + 1;
      return {
        ...room,
        residents: [...residents, newRes],
        occupiedCount: newCount,
        status: newCount >= room.capacity ? 'FULL' : 'AVAILABLE',
      };
    }
    return room;
  });

  setStoredData(STORAGE_KEYS.DORM_ROOMS, updated);

  if (studentId) {
    sendNotification(
      studentId,
      'Dormitory Room Assignment',
      `You have been assigned to ${assignedRoomNumber || 'a dormitory room'} by OSAS Administration.`,
      'DORM'
    );
  }

  logActivity('Add Dorm Resident', 'Dormitory', addedBy, `Assigned ${studentName} (${studentId}) to ${assignedRoomNumber || 'room'}.`);
}

export function removeResidentFromRoom(roomId: string, residentId: string, removedBy: string): void {
  const rooms = getDormRooms();
  let targetRes: any = null;
  let targetRoomNumber = '';
  const updated = rooms.map((room) => {
    if (room.id === roomId) {
      targetRoomNumber = room.roomNumber;
      targetRes = (room.residents || []).find((r) => r.id === residentId || r.studentId === residentId);
      const residents = (room.residents || []).filter((r) => r.id !== residentId && r.studentId !== residentId);
      return {
        ...room,
        residents,
        occupiedCount: residents.length,
        status: residents.length >= room.capacity ? 'FULL' : 'AVAILABLE',
      };
    }
    return room;
  });

  if (targetRes) {
    archiveItem('DORM_RESIDENT', targetRes.id || targetRes.studentId, `${targetRes.studentName} (${targetRes.studentId})`, { ...targetRes, roomId, roomNumber: targetRoomNumber }, removedBy);

    // Notify student that they were removed as resident
    if (targetRes.studentId) {
      sendNotification(
        targetRes.studentId,
        'Dormitory Resident Status Removed',
        `You have been deleted/removed as a resident from ${targetRoomNumber || 'your dormitory room'} by OSAS Administration.`,
        'DORM'
      );
    }

    // Update student's DormApplicant record
    const apps = getDormApplicants();
    const updatedApps = apps.map((a) => {
      if (a.studentId === targetRes.studentId || a.studentId === residentId) {
        return { ...a, status: 'REJECTED' as const, assignedRoomNumber: undefined };
      }
      return a;
    });
    setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updatedApps);

    // Remove dorm reports filed by this student
    const reports = getDormReports();
    const updatedReports = reports.filter((r) => r.studentId !== targetRes.studentId && r.studentId !== residentId);
    setStoredData(STORAGE_KEYS.DORM_REPORTS, updatedReports);
  }

  setStoredData(STORAGE_KEYS.DORM_ROOMS, updated);
  triggerSuccessTransaction('Dorm Resident Removed', `Naitanggal at nailipat sa System Archive ang resident.`);
  logActivity('Remove Dorm Resident', 'Dormitory', removedBy, `Removed resident ${residentId} from room.`);
}

export function deleteDormRoom(roomId: string, deletedBy: string): void {
  const rooms = getDormRooms();
  const target = rooms.find((r) => r.id === roomId);
  if (target) {
    archiveItem('DORM_ROOM', target.id, target.roomNumber, target, deletedBy);

    // Archive linked announcements for this room
    const announcements = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
    const linkedAncs = announcements.filter((a) => a.dormRoomId === roomId);
    linkedAncs.forEach((anc) => {
      archiveItem('ANNOUNCEMENT', anc.id, anc.title, anc, deletedBy);
    });
    const remainingAncs = announcements.filter((a) => a.dormRoomId !== roomId);
    setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, remainingAncs);

    // Notify all residents in this deleted room & clear reports & applicant status
    if (target.residents && target.residents.length > 0) {
      target.residents.forEach((res) => {
        if (res.studentId) {
          sendNotification(
            res.studentId,
            'Dorm Room Deleted',
            `The dormitory room (${target.roomNumber}) you resided in has been deleted by OSAS Administration.`,
            'DORM'
          );
        }
      });

      const resStudentIds = new Set(target.residents.map((r) => r.studentId));
      const apps = getDormApplicants();
      const updatedApps = apps.map((a) => {
        if (resStudentIds.has(a.studentId)) {
          return { ...a, status: 'REJECTED' as const, assignedRoomNumber: undefined };
        }
        return a;
      });
      setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updatedApps);

      const reports = getDormReports();
      const updatedReports = reports.filter((r) => !resStudentIds.has(r.studentId) && r.roomNumber !== target.roomNumber);
      setStoredData(STORAGE_KEYS.DORM_REPORTS, updatedReports);
    }

    const updated = rooms.filter((r) => r.id !== roomId);
    setStoredData(STORAGE_KEYS.DORM_ROOMS, updated);
    triggerSuccessTransaction('Dorm Room Archived', `Nailipat sa System Archive Vault ang kwartong ${target.roomNumber}.`);
    logActivity('Delete Dorm Room', 'Dormitory', deletedBy, `Deleted dorm room "${target.roomNumber}".`);
  }
}

export function announceDormAvailability(roomId: string, adminName: string): void {
  const rooms = getDormRooms();
  const room = rooms.find((r) => r.id === roomId);
  if (!room) return;

  const title = `Dorm Slot Open: ${room.roomNumber}`;
  const content = `A slot is available in ${room.roomNumber} (${room.floor}, ${room.gender} Wing). Available capacity: ${room.capacity - room.occupiedCount} slots remaining. Submit your application now via your student portal!`;

  addAnnouncement(
    {
      title,
      content,
      category: 'DORMITORY',
      expirationDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
      dormRoomId: room.id,
    },
    adminName
  );

  logActivity('Announce Dorm Slot', 'Dormitory', adminName, `Broadcasted dorm availability announcement for ${room.roomNumber}.`);
}

export function getDormApplicants(): DormApplicant[] {
  return getStoredData<DormApplicant[]>(STORAGE_KEYS.DORM_APPLICANTS, []);
}

export function applyDorm(
  student: User,
  address: string,
  reason: string,
  attachmentName?: string
): DormApplicant {
  const apps = getDormApplicants();
  const newApp: DormApplicant = {
    id: `dapp-${Date.now()}`,
    studentId: student.studentId || student.id,
    studentName: student.fullName,
    studentEmail: student.email,
    address,
    reason,
    attachmentName: attachmentName || 'Dorm_Application_Form.pdf',
    appliedAt: new Date().toISOString(),
    status: 'PENDING',
  };

  setStoredData(STORAGE_KEYS.DORM_APPLICANTS, [newApp, ...apps]);

  sendNotification('ADMIN', `New Dormitory Application`, `${student.fullName} submitted a dormitory residence application.`, 'DORM');

  // Dispatch email notification to Admin & confirmation to Student
  sendDormApplicationAlertEmail(newApp).catch((err) =>
    console.warn('[Dorm Application Email] Error:', err)
  );

  logActivity('Dorm Application', 'Dormitory', student.fullName, `Submitted dormitory application.`);
  return newApp;
}

export function acceptDormApplicantAndAssignRoom(applicantId: string, targetRoomId: string, adminName: string): void {
  const apps = getDormApplicants();
  const rooms = getDormRooms();
  const targetRoom = rooms.find((r) => r.id === targetRoomId);

  if (!targetRoom) return;

  let applicantName = '';
  let studentId = '';
  let updatedAppObj: DormApplicant | null = null;

  const updatedApps = apps.map((a) => {
    if (a.id === applicantId) {
      applicantName = a.studentName;
      studentId = a.studentId;
      updatedAppObj = {
        ...a,
        status: 'ACCEPTED' as ApplicationStatus,
        assignedRoomNumber: targetRoom.roomNumber,
      };
      return updatedAppObj;
    }
    return a;
  });

  setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updatedApps);

  // Add resident to target room
  addResidentToRoom(targetRoomId, studentId, applicantName, 'N/A', adminName);

  sendNotification(
    studentId,
    `Dormitory Application Approved!`,
    `Congratulations! Your dorm application was accepted and assigned to ${targetRoom.roomNumber}.`,
    'DORM'
  );

  if (updatedAppObj) {
    sendDormApplicationStatusEmail(updatedAppObj, 'ACCEPTED', targetRoom.roomNumber).catch((err) =>
      console.warn('[Dorm Application Approved Email] Error:', err)
    );
  }

  logActivity('Accept Dorm Applicant', 'Dormitory', adminName, `Accepted ${applicantName} into ${targetRoom.roomNumber}.`);
}

export function rejectDormApplicant(applicantId: string, adminName: string): void {
  const apps = getDormApplicants();
  let studentId = '';
  let updatedAppObj: DormApplicant | null = null;

  const updatedApps = apps.map((a) => {
    if (a.id === applicantId) {
      studentId = a.studentId;
      updatedAppObj = { ...a, status: 'REJECTED' as ApplicationStatus };
      return updatedAppObj;
    }
    return a;
  });

  setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updatedApps);

  sendNotification(studentId, `Dormitory Application Status`, `Regrettably, your dormitory application was not approved at this time.`, 'DORM');

  if (updatedAppObj) {
    sendDormApplicationStatusEmail(updatedAppObj, 'REJECTED').catch((err) =>
      console.warn('[Dorm Application Rejected Email] Error:', err)
    );
  }

  logActivity('Reject Dorm Applicant', 'Dormitory', adminName, `Rejected dorm applicant ID ${applicantId}.`);
}

export function reApproveDormApplicant(applicantId: string, adminName: string): void {
  const apps = getStoredData<DormApplicant[]>(STORAGE_KEYS.DORM_APPLICANTS, []);
  const updated = apps.map((a) => {
    if (a.id === applicantId) {
      return { ...a, status: 'PENDING' as ApplicationStatus };
    }
    return a;
  });
  setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updated);
  triggerSuccessTransaction('Applicant Status Updated', 'Ibinalik sa Pending status ang dormitory residency application.');
  logActivity('Re-approve Dorm Applicant', 'Dormitory', adminName, `Re-approved dorm applicant ${applicantId} back to pending.`);
}

// --- STUDENT FEEDBACK API ---
export function getStudentFeedbacks(): StudentFeedback[] {
  return getStoredData<StudentFeedback[]>(STORAGE_KEYS.FEEDBACKS, []);
}

export const getFeedbacks = getStudentFeedbacks;

export function canStudentSubmitFeedback(studentId: string): { allowed: boolean; nextAllowedDate?: string } {
  const feedbacks = getStudentFeedbacks();
  const studentFeedbacks = feedbacks.filter((f) => f.studentId === studentId);
  if (studentFeedbacks.length === 0) return { allowed: true };

  // Sort latest
  studentFeedbacks.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  const latest = studentFeedbacks[0];
  const lastTime = new Date(latest.submittedAt).getTime();
  const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  if (now - lastTime < oneWeekMs) {
    const nextAllowed = new Date(lastTime + oneWeekMs).toLocaleDateString();
    return { allowed: false, nextAllowedDate: nextAllowed };
  }

  return { allowed: true };
}

export function submitStudentFeedback(student: User, title: string, content: string): { success: boolean; message: string } {
  const check = canStudentSubmitFeedback(student.studentId || student.id);
  if (!check.allowed) {
    return {
      success: false,
      message: `You have already submitted feedback this week. You can submit another feedback on or after ${check.nextAllowedDate}.`,
    };
  }

  const list = getStudentFeedbacks();
  const newFb: StudentFeedback = {
    id: `fb-${Date.now()}`,
    studentId: student.studentId || student.id,
    studentName: student.fullName,
    title,
    content,
    submittedAt: new Date().toISOString(),
  };

  setStoredData(STORAGE_KEYS.FEEDBACKS, [newFb, ...list]);

  sendNotification('ADMIN', `New Student Feedback Received`, `${student.fullName}: "${title}"`, 'SYSTEM', 'student_feedbacks');

  logActivity('Submit Feedback', 'Student Feedback', student.fullName, `Submitted feedback: "${title}".`);
  return { success: true, message: 'Thank you! Your feedback has been sent to the OSAS Admin.' };
}

export function submitFeedback(student: User, title: string, content: string): { success: boolean; error?: string } {
  const res = submitStudentFeedback(student, title, content);
  return { success: res.success, error: res.message };
}

// --- ARCHIVE API ---
export function getArchiveItems(): ArchiveItem[] {
  const rawList = getStoredData<ArchiveItem[]>(STORAGE_KEYS.ARCHIVE, []);
  const purgedIds = getPurgedIds();
  const seenIds = new Set<string>();
  const seenOrigKeys = new Set<string>();
  const deduped: ArchiveItem[] = [];

  for (const item of rawList) {
    if (!item || !item.id) continue;
    if (purgedIds.has(String(item.id)) || (item.originalId && purgedIds.has(String(item.originalId)))) {
      continue;
    }

    const origKey = item.originalId ? `${item.type}-${item.originalId}` : item.id;
    if (seenOrigKeys.has(origKey)) {
      continue;
    }
    seenOrigKeys.add(origKey);

    let finalId = String(item.id);
    if (seenIds.has(finalId)) {
      finalId = `${finalId}-${Math.random().toString(36).slice(2, 7)}`;
    }
    seenIds.add(finalId);

    deduped.push({ ...item, id: finalId });
  }

  if (deduped.length !== rawList.length) {
    try {
      localStorage.setItem(STORAGE_KEYS.ARCHIVE, JSON.stringify(deduped));
      syncDataToServer(STORAGE_KEYS.ARCHIVE, deduped);
    } catch (_) {}
  }

  return deduped;
}

export function archiveItem(
  type: ArchiveItem['type'],
  originalId: string,
  title: string,
  data: any,
  archivedBy: string
): void {
  const items = getArchiveItems();
  // Filter out any existing archive entry for the same originalId and type to prevent duplicates
  const filtered = items.filter((i) => !(i.originalId === originalId && i.type === type));
  const newItem: ArchiveItem = {
    id: `arch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    originalId,
    type,
    title,
    deletedAt: new Date().toISOString(),
    data,
  };
  setStoredData(STORAGE_KEYS.ARCHIVE, [newItem, ...filtered]);
  logActivity('Archive Item', 'System Archive', archivedBy, `Archived ${type} item: "${title}".`);
}

export function restoreArchiveItem(archiveId: string, restoredBy: string): void {
  const items = getArchiveItems();
  const target = items.find((i) => i.id === archiveId);
  if (!target) return;

  const data = target.data;

  if (target.type === 'STUDENT_RECORD' || (target.type as string) === 'USER') {
    const list = getStoredData<User[]>(STORAGE_KEYS.USERS, []);
    if (!list.some((u) => u.id === data.id || (data.studentId && u.studentId === data.studentId))) {
      setStoredData(STORAGE_KEYS.USERS, [data, ...list]);
    } else {
      setStoredData(
        STORAGE_KEYS.USERS,
        list.map((u) => (u.id === data.id || (data.studentId && u.studentId === data.studentId) ? data : u))
      );
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang student record ni ${target.title} pabalik sa Student Records Module.`);
  } else if (target.type === 'DISCIPLINARY_REPORT') {
    const list = getStoredData<DisciplinaryReport[]>(STORAGE_KEYS.DISCIPLINARY_REPORTS, []);
    const cleanReport: DisciplinaryReport = { ...data, isArchived: false };
    if (list.some((r) => r.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.DISCIPLINARY_REPORTS,
        list.map((r) => (r.id === data.id ? cleanReport : r))
      );
    } else {
      setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, [cleanReport, ...list]);
    }
    triggerSuccessTransaction(
      'Restored!',
      `Nai-restore ang student incident report para kay "${data.reportedStudentName || target.title}" pabalik sa Disciplinary Module (Student Incident Reports tab).`
    );
  } else if (target.type === 'DISCIPLINARY') {
    const list = getStoredData<DisciplinaryRecord[]>(STORAGE_KEYS.DISCIPLINARY, []);
    const cleanRecord: DisciplinaryRecord = { ...data, isArchivedByAdmin: false, isArchived: false };
    if (list.some((d) => d.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.DISCIPLINARY,
        list.map((d) => (d.id === data.id ? cleanRecord : d))
      );
    } else {
      setStoredData(STORAGE_KEYS.DISCIPLINARY, [cleanRecord, ...list]);
    }
    triggerSuccessTransaction(
      'Restored!',
      `Nai-restore ang opisyal na disciplinary record para kay "${data.studentName || target.title}" pabalik sa Disciplinary Module (Official Disciplinary Records Log tab).`
    );
  } else if (target.type === 'INTERVENTION') {
    const list = getStoredData<InterventionRecord[]>(STORAGE_KEYS.INTERVENTIONS, []);
    const cleanRecord: InterventionRecord = { ...data, isArchived: false };
    if (list.some((d) => d.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.INTERVENTIONS,
        list.map((d) => (d.id === data.id ? cleanRecord : d))
      );
    } else {
      setStoredData(STORAGE_KEYS.INTERVENTIONS, [cleanRecord, ...list]);
    }
    triggerSuccessTransaction(
      'Restored!',
      `Nai-restore ang intervention record para kay "${data.studentName || target.title}" pabalik sa Intervention Module.`
    );
  } else if (target.type === 'ANNOUNCEMENT') {
    const list = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
    if (list.some((a) => a.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.ANNOUNCEMENTS,
        list.map((a) => (a.id === data.id ? { ...data, isArchived: false } : a))
      );
    } else {
      setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, [{ ...data, isArchived: false }, ...list]);
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang announcement "${target.title}" pabalik sa Announcements Module.`);
  } else if (target.type === 'SCHOLARSHIP') {
    const list = getStoredData<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, []);
    if (list.some((s) => s.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.SCHOLARSHIPS,
        list.map((s) => (s.id === data.id ? { ...data, isArchived: false } : s))
      );
    } else {
      setStoredData(STORAGE_KEYS.SCHOLARSHIPS, [{ ...data, isArchived: false }, ...list]);
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang scholarship "${target.title}" pabalik sa Scholarship Module.`);
  } else if ((target.type as string) === 'DORM_APPLICANT') {
    const list = getStoredData<DormApplicant[]>(STORAGE_KEYS.DORM_APPLICANTS, []);
    if (list.some((a) => a.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.DORM_APPLICANTS,
        list.map((a) => (a.id === data.id ? data : a))
      );
    } else {
      setStoredData(STORAGE_KEYS.DORM_APPLICANTS, [data, ...list]);
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang dormitory applicant record pabalik sa Dormitory Module (Applications tab).`);
  } else if (target.type === 'DORM_ROOM') {
    const list = getStoredData<DormRoom[]>(STORAGE_KEYS.DORM_ROOMS, []);
    if (list.some((r) => r.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.DORM_ROOMS,
        list.map((r) => (r.id === data.id ? { ...data, isArchived: false } : r))
      );
    } else {
      setStoredData(STORAGE_KEYS.DORM_ROOMS, [{ ...data, isArchived: false }, ...list]);
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang kwartong ${target.title} pabalik sa Dormitory Module.`);
  } else if (target.type === 'DORM_RESIDENT') {
    const rooms = getStoredData<DormRoom[]>(STORAGE_KEYS.DORM_ROOMS, []);
    let matchedRoom = rooms.find((r) => r.id === data.roomId || r.roomNumber === data.roomNumber);
    if (!matchedRoom && rooms.length > 0) {
      matchedRoom = rooms[0];
    }
    if (matchedRoom) {
      const targetRoomId = matchedRoom.id;
      const updatedRooms = rooms.map((r) => {
        if (r.id === targetRoomId) {
          const res = r.residents || [];
          if (!res.some((resident) => resident.id === data.id || resident.studentId === data.studentId)) {
            const cleanedRes = {
              id: data.id || `res-${Date.now()}`,
              studentId: data.studentId,
              studentName: data.studentName,
              assignedDate: data.assignedDate || new Date().toISOString().split('T')[0],
              contactNumber: data.contactNumber || 'N/A',
            };
            const newRes = [...res, cleanedRes];
            return {
              ...r,
              residents: newRes,
              occupiedCount: newRes.length,
              status: (newRes.length >= r.capacity ? 'FULL' : 'AVAILABLE') as 'FULL' | 'AVAILABLE',
            };
          }
        }
        return r;
      });
      setStoredData(STORAGE_KEYS.DORM_ROOMS, updatedRooms);

      // Restore applicant status if applicable
      if (data.studentId) {
        const apps = getStoredData<DormApplicant[]>(STORAGE_KEYS.DORM_APPLICANTS, []);
        const updatedApps = apps.map((a) => {
          if (a.studentId === data.studentId) {
            return { ...a, status: 'ACCEPTED' as const, assignedRoomNumber: matchedRoom.roomNumber };
          }
          return a;
        });
        setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updatedApps);
      }
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang resident pabalik sa Dormitory Room.`);
  } else if (target.type === 'SAFETY_REPORT') {
    const list = getStoredData<SafetyReport[]>(STORAGE_KEYS.SAFETY_REPORTS, []);
    if (!list.some((r) => r.id === data.id)) {
      setStoredData(STORAGE_KEYS.SAFETY_REPORTS, [data, ...list]);
    } else {
      setStoredData(
        STORAGE_KEYS.SAFETY_REPORTS,
        list.map((r) => (r.id === data.id ? data : r))
      );
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang safety incident report pabalik sa Emergency Reports Module.`);
  } else if (target.type === 'REJECTED_SCHOLARSHIP_APPLICATION') {
    const list = getStoredData<ScholarshipApplication[]>(STORAGE_KEYS.SCHOLARSHIP_APPS, []);
    if (!list.some((a) => a.id === data.id)) {
      setStoredData(STORAGE_KEYS.SCHOLARSHIP_APPS, [data, ...list]);
    } else {
      setStoredData(
        STORAGE_KEYS.SCHOLARSHIP_APPS,
        list.map((a) => (a.id === data.id ? data : a))
      );
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang scholarship application record pabalik sa Scholarship Module (Applications tab).`);
  } else if (target.type === 'APPOINTMENT' || target.type === 'EXPIRED_APPOINTMENT') {
    const list = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
    const cleanAppointment: Appointment = {
      ...data,
      isArchived: false,
      // If it was expired, refresh completedAt to now so it gets a fresh 1-week window
      completedAt: data.status === 'COMPLETED' ? new Date().toISOString() : data.completedAt,
    };
    if (list.some((a) => a.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.APPOINTMENTS,
        list.map((a) => (a.id === data.id ? cleanAppointment : a))
      );
    } else {
      setStoredData(STORAGE_KEYS.APPOINTMENTS, [cleanAppointment, ...list]);
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang appointment "${target.title}" pabalik sa Appointments Module.`);
  } else if (target.type === 'DORM_REPORT') {
    const list = getStoredData<DormReport[]>(STORAGE_KEYS.DORM_REPORTS, []);
    if (list.some((r) => r.id === data.id)) {
      setStoredData(
        STORAGE_KEYS.DORM_REPORTS,
        list.map((r) => (r.id === data.id ? { ...data, isArchived: false } : r))
      );
    } else {
      setStoredData(STORAGE_KEYS.DORM_REPORTS, [{ ...data, isArchived: false }, ...list]);
    }
    triggerSuccessTransaction('Restored!', `Nai-restore ang dorm maintenance report "${target.title}" pabalik sa Dormitory Module.`);
  } else {
    triggerSuccessTransaction('Restored!', `Nai-restore ang item "${target.title}" pabalik sa system module.`);
  }

  const updatedArchive = items.filter((i) => i.id !== archiveId);
  setStoredData(STORAGE_KEYS.ARCHIVE, updatedArchive);

  logActivity('Restore Archive Item', 'System Archive', restoredBy, `Restored ${target.type}: "${target.title}".`);
}

export function purgeArchiveItem(archiveId: string, purgedBy: string): void {
  const items = getArchiveItems();
  const target = items.find((i) => i.id === archiveId);
  const updatedArchive = items.filter((i) => i.id !== archiveId);
  setStoredData(STORAGE_KEYS.ARCHIVE, updatedArchive);

  // Blacklist purged ID in local and cloud to prevent re-hydration
  const purgedIds = getPurgedIds();
  if (archiveId) purgedIds.add(archiveId);
  if (target?.originalId) purgedIds.add(target.originalId);
  if (target?.data?.id) purgedIds.add(String(target.data.id));
  savePurgedIds(purgedIds);

  const rawId = target?.data?.id || target?.originalId;
  if (rawId) {
    // 1. Interventions
    const interventions = getStoredData<InterventionRecord[]>(STORAGE_KEYS.INTERVENTIONS, []);
    setStoredData(STORAGE_KEYS.INTERVENTIONS, interventions.filter((r) => r.id !== rawId));

    // 2. Appointments
    const appointments = getStoredData<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, []);
    setStoredData(STORAGE_KEYS.APPOINTMENTS, appointments.filter((a) => a.id !== rawId));

    // 3. Users / Students
    const users = getStoredData<User[]>(STORAGE_KEYS.USERS, []);
    setStoredData(STORAGE_KEYS.USERS, users.filter((u) => u.id !== rawId && u.studentId !== rawId));

    // 4. Announcements
    const announcements = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, []);
    setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, announcements.filter((a) => a.id !== rawId));

    // 5. Scholarships
    const scholarships = getStoredData<Scholarship[]>(STORAGE_KEYS.SCHOLARSHIPS, []);
    setStoredData(STORAGE_KEYS.SCHOLARSHIPS, scholarships.filter((s) => s.id !== rawId));

    // 6. Scholarship Apps
    const scholarshipApps = getStoredData<ScholarshipApplication[]>(STORAGE_KEYS.SCHOLARSHIP_APPS, []);
    setStoredData(STORAGE_KEYS.SCHOLARSHIP_APPS, scholarshipApps.filter((a) => a.id !== rawId));

    // 7. Disciplinary Reports
    const disciplinaryReports = getStoredData<DisciplinaryReport[]>(STORAGE_KEYS.DISCIPLINARY_REPORTS, []);
    setStoredData(STORAGE_KEYS.DISCIPLINARY_REPORTS, disciplinaryReports.filter((d) => d.id !== rawId));

    // 8. Disciplinary Records
    const disciplinary = getStoredData<DisciplinaryRecord[]>(STORAGE_KEYS.DISCIPLINARY, []);
    setStoredData(STORAGE_KEYS.DISCIPLINARY, disciplinary.filter((d) => d.id !== rawId));

    // 9. Dorm Rooms
    const dormRooms = getStoredData<DormRoom[]>(STORAGE_KEYS.DORM_ROOMS, []);
    setStoredData(STORAGE_KEYS.DORM_ROOMS, dormRooms.filter((d) => d.id !== rawId));

    // 10. Dorm Applicants
    const dormApps = getStoredData<DormApplicant[]>(STORAGE_KEYS.DORM_APPLICANTS, []);
    setStoredData(STORAGE_KEYS.DORM_APPLICANTS, dormApps.filter((d) => d.id !== rawId));

    // 11. Dorm Reports
    const dormReports = getStoredData<DormReport[]>(STORAGE_KEYS.DORM_REPORTS, []);
    setStoredData(STORAGE_KEYS.DORM_REPORTS, dormReports.filter((d) => d.id !== rawId));

    // 12. Safety Reports
    const safetyReports = getStoredData<SafetyReport[]>(STORAGE_KEYS.SAFETY_REPORTS, []);
    setStoredData(STORAGE_KEYS.SAFETY_REPORTS, safetyReports.filter((s) => s.id !== rawId));

    // 13. Feedbacks
    const feedbacks = getStoredData<StudentFeedback[]>(STORAGE_KEYS.FEEDBACKS, []);
    setStoredData(STORAGE_KEYS.FEEDBACKS, feedbacks.filter((f) => f.id !== rawId));
  }

  triggerSuccessTransaction('Purged!', `Permanently deleted "${target?.title || 'Archive Item'}" from system storage.`);
  logActivity('Purge Archive Item', 'System Archive', purgedBy, `Permanently purged ${target?.type || 'item'}: "${target?.title || archiveId}".`);
}

export function getActivityLogs(): ActivityLog[] {
  const logs = getStoredData<ActivityLog[]>(STORAGE_KEYS.ACTIVITY_LOGS, []);
  const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  return logs.filter((log) => {
    if (log.timestamp) {
      const logTime = new Date(log.timestamp).getTime();
      return now - logTime <= THIRTY_DAYS_MS;
    }
    return true;
  });
}

// --- NEW STU-SERVE UTILITY FUNCTIONS ---

export function toggleAnnouncementHeart(announcementId: string, studentName: string): Announcement[] {
  const announcements = getStoredData<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, initialAnnouncements);
  const updated = announcements.map((a) => {
    if (a.id === announcementId) {
      const reacts = a.heartReacts || [];
      const hasHeart = reacts.includes(studentName);
      const newReacts = hasHeart ? reacts.filter((n) => n !== studentName) : [...reacts, studentName];
      return { ...a, heartReacts: newReacts };
    }
    return a;
  });
  setStoredData(STORAGE_KEYS.ANNOUNCEMENTS, updated);
  return updated;
}

export function updateUserAvatar(userId: string, avatarUrl: string): User | null {
  const users = getUsers();
  let updatedUser: User | null = null;
  const updatedUsers = users.map((u) => {
    if (u.id === userId || u.studentId === userId) {
      updatedUser = { ...u, avatarUrl };
      return updatedUser;
    }
    return u;
  });
  setStoredData(STORAGE_KEYS.USERS, updatedUsers);

  // Update current user in storage if matching
  const currentUser = getCurrentUser();
  if (currentUser && (currentUser.id === userId || currentUser.studentId === userId)) {
    const updated = { ...currentUser, avatarUrl };
    setCurrentUser(updated);
    return updated;
  }
  return updatedUser;
}

export function toggleDisciplinaryMark(recordId: string, role: 'ADMIN' | 'STUDENT'): DisciplinaryRecord[] {
  const records = getStoredData<DisciplinaryRecord[]>(STORAGE_KEYS.DISCIPLINARY, []);
  const updated = records.map((r) => {
    if (r.id === recordId) {
      const adminDone = role === 'ADMIN' ? !r.adminMarkedDone : !!r.adminMarkedDone;
      const studentDone = role === 'STUDENT' ? !r.studentMarkedDone : !!r.studentMarkedDone;

      // When both marked done, status becomes COMPLETED, otherwise SANCTIONED
      let status: 'SANCTIONED' | 'COMPLETED' = 'SANCTIONED';
      if (adminDone && studentDone) {
        status = 'COMPLETED';
      } else {
        status = 'SANCTIONED';
      }

      return {
        ...r,
        adminMarkedDone: adminDone,
        studentMarkedDone: studentDone,
        status,
      };
    }
    return r;
  });
  setStoredData(STORAGE_KEYS.DISCIPLINARY, updated);
  return updated;
}

export interface EmailLog {
  id: string;
  email: string;
  subject: string;
  body: string;
  sentAt: string;
}

export function logEmailDispatch(email: string, subject: string, body: string): void {
  const logs = getStoredData<EmailLog[]>(STORAGE_KEYS.EMAIL_LOGS, []);
  const newLog: EmailLog = {
    id: `email-${Date.now()}`,
    email,
    subject,
    body,
    sentAt: new Date().toISOString(),
  };
  setStoredData(STORAGE_KEYS.EMAIL_LOGS, [newLog, ...logs]);
}

export function getEmailLogs(): EmailLog[] {
  return getStoredData<EmailLog[]>(STORAGE_KEYS.EMAIL_LOGS, []);
}

export function archiveSafetyReport(reportId: string, archivedBy: string): void {
  const reports = getStoredData<SafetyReport[]>(STORAGE_KEYS.SAFETY_REPORTS, []);
  const target = reports.find((r) => r.id === reportId);
  if (target) {
    archiveItem(
      'SAFETY_REPORT',
      target.id,
      `Safety Incident: ${target.location} (${target.studentName})`,
      target,
      archivedBy
    );
    const updated = reports.filter((r) => r.id !== reportId);
    setStoredData(STORAGE_KEYS.SAFETY_REPORTS, updated);
    triggerSuccessTransaction(
      'Report Archived',
      'Ang Safety Incident Report ay matagumpay na na-archive at nailipat sa System Settings Archive Vault.'
    );
  }
}

export function archiveRejectedScholarshipApp(appId: string, archivedBy: string): void {
  const apps = getStoredData<ScholarshipApplication[]>(STORAGE_KEYS.SCHOLARSHIP_APPS, []);
  const target = apps.find((a) => a.id === appId);
  if (target) {
    archiveItem(
      'REJECTED_SCHOLARSHIP_APPLICATION',
      target.id,
      `Rejected Scholarship: ${target.studentName} (${target.scholarshipTitle})`,
      target,
      archivedBy
    );
    const updated = apps.filter((a) => a.id !== appId);
    setStoredData(STORAGE_KEYS.SCHOLARSHIP_APPS, updated);
    triggerSuccessTransaction(
      'Applicant Archived',
      'Ang rejected scholarship applicant ay matagumpay na na-archive at nailipat sa System Settings Archive Vault.'
    );
  }
}

export function archiveRejectedDormApplicant(applicantId: string, archivedBy: string): void {
  const apps = getStoredData<DormApplicant[]>(STORAGE_KEYS.DORM_APPLICANTS, []);
  const target = apps.find((a) => a.id === applicantId);
  if (target) {
    archiveItem(
      'DORM_APPLICANT',
      target.id,
      `Rejected Dorm Applicant: ${target.studentName} (${target.studentId})`,
      target,
      archivedBy
    );
    const updated = apps.filter((a) => a.id !== applicantId);
    setStoredData(STORAGE_KEYS.DORM_APPLICANTS, updated);
    triggerSuccessTransaction(
      'Applicant Archived',
      'Ang rejected dormitory applicant ay matagumpay na na-archive at nailipat sa System Settings Archive Vault.'
    );
  }
}

// --- RATINGS & OSAS EVALUATION API ---

export function getRatingLabel(rating: number): string {
  if (rating >= 5) return '5 Stars - Napakahusay (Excellent)';
  if (rating === 4) return '4 Stars - Napakamabuti (Very Good)';
  if (rating === 3) return '3 Stars - Mabuti (Good)';
  if (rating === 2) return '2 Stars - Katamtaman (Fair)';
  return '1 Star - Masama (Poor)';
}

export function getTransactionRatings(): TransactionRating[] {
  return getStoredData<TransactionRating[]>(STORAGE_KEYS.TRANSACTION_RATINGS, []);
}

export function addTransactionRating(
  data: Omit<TransactionRating, 'id' | 'createdAt' | 'ratingLabel'> & { ratingLabel?: string }
): TransactionRating {
  const list = getTransactionRatings();
  const existing = list.find((r) => r.transactionId === data.transactionId);
  if (existing) {
    return existing;
  }

  const label = data.ratingLabel || getRatingLabel(data.rating);
  const newRating: TransactionRating = {
    id: `trat-${Date.now()}`,
    ...data,
    ratingLabel: label,
    createdAt: new Date().toISOString(),
  };

  setStoredData(STORAGE_KEYS.TRANSACTION_RATINGS, [newRating, ...list]);

  sendNotification(
    'ADMIN',
    `New Star Rating Received (${data.category === 'APPOINTMENT' ? 'Appointment' : 'Dorm Report'})`,
    `${data.studentName} rated ${data.rating}/5 stars (${label}) for ${data.category === 'APPOINTMENT' ? 'Counseling Appointment' : 'Dorm Maintenance'}.`,
    'SYSTEM',
    'ratings'
  );

  triggerSuccessTransaction(
    'Rating Submitted!',
    `Salamat! Naisumite ang iyong ${data.rating}-Star rating para sa ${data.category === 'APPOINTMENT' ? 'Appointment' : 'Dorm Report'}.`
  );

  logActivity('Submit Star Rating', 'Ratings', data.studentName, `Rated ${data.category} transaction ID ${data.transactionId}: ${data.rating}/5 stars.`);

  return newRating;
}

export function getOsasEvaluations(): OsasServiceEvaluation[] {
  return getStoredData<OsasServiceEvaluation[]>(STORAGE_KEYS.OSAS_EVALUATIONS, []);
}

export function canStudentSubmitWeeklyEvaluation(studentId: string): { allowed: boolean; nextAllowedDate?: string } {
  const list = getOsasEvaluations();
  const studentEvals = list.filter((e) => e.studentId === studentId);
  if (studentEvals.length === 0) return { allowed: true };

  studentEvals.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
  const latest = studentEvals[0];
  const lastTime = new Date(latest.submittedAt).getTime();
  const oneWeekMs = 7 * 24 * 60 * 60 * 1000;
  const now = Date.now();

  if (now - lastTime < oneWeekMs) {
    const nextAllowed = new Date(lastTime + oneWeekMs).toLocaleDateString();
    return { allowed: false, nextAllowedDate: nextAllowed };
  }

  return { allowed: true };
}

export function submitOsasEvaluation(
  student: User,
  answers: OsasEvaluationQuestionAnswer[],
  feedbackContent: string
): { success: boolean; message: string } {
  const studentId = student.studentId || student.id;
  const check = canStudentSubmitWeeklyEvaluation(studentId);
  if (!check.allowed) {
    return {
      success: false,
      message: `Maaari ka lamang magsumite ng OSAS Service Evaluation minsan sa isang linggo. Makakapag-sumite ka ulit sa o pagkatapos ng ${check.nextAllowedDate}.`,
    };
  }

  const total = answers.reduce((sum, a) => sum + a.score, 0);
  const avg = Number((total / (answers.length || 1)).toFixed(2));
  const roundedAvg = Math.round(avg);
  const overallLabel = getRatingLabel(roundedAvg);

  const list = getOsasEvaluations();
  const newEval: OsasServiceEvaluation = {
    id: `oseval-${Date.now()}`,
    studentId,
    studentName: student.fullName,
    answers,
    overallAverage: avg,
    overallLabel,
    feedbackContent,
    submittedAt: new Date().toISOString(),
  };

  setStoredData(STORAGE_KEYS.OSAS_EVALUATIONS, [newEval, ...list]);

  // Submit as student feedback as well
  const fbTitle = `OSAS Service Evaluation (${avg}/5.0 - ${overallLabel})`;
  submitStudentFeedback(student, fbTitle, feedbackContent || 'Submitted 8-Question OSAS Service Evaluation.');

  sendNotification(
    'ADMIN',
    `New OSAS Service Evaluation Received`,
    `${student.fullName} submitted an OSAS evaluation with overall rating: ${avg}/5.0 stars.`,
    'SYSTEM',
    'ratings'
  );

  triggerSuccessTransaction(
    'Evaluation Submitted!',
    `Maraming salamat! Naisumite ang iyong evaluation sa serbisyo ng OSAS sa Admin Ratings Module.`
  );

  logActivity('Submit OSAS Evaluation', 'Ratings', student.fullName, `Submitted OSAS service evaluation with average rating ${avg}/5.0.`);

  return { success: true, message: 'Maraming salamat! Naisumite ang iyong evaluation sa serbisyo ng OSAS.' };
}


