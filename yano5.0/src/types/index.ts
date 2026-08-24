export type SystemModule =
  | 'dashboard'
  | 'safety_reports'
  | 'register_student'
  | 'announcements'
  | 'scholarship'
  | 'appointments'
  | 'disciplinary'
  | 'intervention'
  | 'dormitory'
  | 'student_records'
  | 'ratings'
  | 'activity_logs'
  | 'settings'
  | 'submit_feedback';

export type UserRole = 'ADMIN' | 'STUDENT';

export interface User {
  id: string;
  studentId?: string; // e.g. "2024-0104"
  fullName: string;
  email: string;
  contactNumber?: string;
  address?: string;
  permanentAddress?: string;
  role: UserRole;
  avatarUrl: string;
  yearLevel?: string;
  course?: string;
  oneTimePassword?: string;
  password?: string;
  isSuspended?: boolean;
  createdAt: string;
}

export type SafetyReportStatus = 'REPORTED' | 'RESOLVED' | 'ESCALATED';

export interface SafetyReport {
  id: string;
  studentId: string;
  studentName: string;
  isAnonymous: boolean;
  description: string;
  involvedPersons: string;
  location: string;
  evidenceUrl?: string;
  reportedAt: string;
  status: SafetyReportStatus;
  isUrgent: boolean;
  notes?: string;
}

export type AnnouncementCategory = 'SCHOOL' | 'SCHOLARSHIP' | 'DORMITORY';

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: AnnouncementCategory;
  createdAt: string;
  expirationDate: string;
  imageUrl?: string;
  externalLink?: string;
  postedBy: string;
  isArchived?: boolean;
  scholarshipId?: string;
  dormRoomId?: string;
  heartReacts?: string[]; // Student names or IDs who heart reacted ("I am looking forward")
}

export type ScholarshipStatus = 'ACTIVE' | 'CLOSED' | 'DRAFT';

export interface Scholarship {
  id: string;
  title: string;
  description: string;
  requirements: string;
  deadline: string;
  amount?: string;
  maxSlots: number;
  status: ScholarshipStatus;
  createdAt: string;
  isArchived?: boolean;
}

export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface ScholarshipApplication {
  id: string;
  scholarshipId: string;
  scholarshipTitle: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  course: string;
  yearLevel: string;
  appliedAt: string;
  status: ApplicationStatus;
  adminNotes?: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

export type AppointmentStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'RESCHEDULED'
  | 'REJECTED'
  | 'DONE_ADMIN'
  | 'DONE_STUDENT'
  | 'COMPLETED';

export interface Appointment {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  description: string;
  preferredDate: string;
  preferredTime: string;
  status: AppointmentStatus;
  adminPreferredDate?: string;
  adminPreferredTime?: string;
  adminNotes?: string;
  rescheduleReason?: string;
  createdAt: string;
  completedAt?: string;
  adminMarkedDone?: boolean;
  studentMarkedDone?: boolean;
  isArchived?: boolean;
  updatedAt?: number;
}

export interface DisciplinaryRecord {
  id: string;
  studentId: string;
  studentName: string;
  course?: string;
  yearLevel?: string;
  offenseType: string;
  description: string;
  sanction: string;
  reportedBy?: string; // Security Personnel, Faculty/Staff, OSAS Officer, Student, Anonymous Reporter
  actionTaken?: string; // Verbal Warning Issued, Written Warning Issued, Others
  actionTakenOther?: string;
  dateLogged: string;
  issuedBy: string;
  isArchived?: boolean;
  isArchivedByAdmin?: boolean;
  adminMarkedDone?: boolean;
  studentMarkedDone?: boolean;
  status?: 'SANCTIONED' | 'COMPLETED';
  reportId?: string;
  startDate?: string;
  completionDate?: string;
  remarks?: string;
}

export type IncidentType =
  | 'Tobacco/Nicotine use'
  | 'Vaping'
  | 'Possession of Prohibited Items'
  | 'Discipline'
  | 'Others';

export type DisciplinaryReportStatus =
  | 'SUBMITTED'
  | 'UNDER_INVESTIGATION'
  | 'SANCTIONED'
  | 'RESOLVED'
  | 'DISMISSED';

export type DisciplinaryReporterRole =
  | 'Security Personnel'
  | 'Faculty/Staff'
  | 'OSAS Officer'
  | 'Student'
  | 'Anonymous Reporter';

export type DisciplinaryActionTaken =
  | 'Verbal Warning Issued'
  | 'Written Warning Issued'
  | 'Others';

export interface DisciplinaryReport {
  id: string;
  reporterStudentId: string;
  reporterName: string;
  reporterRole?: DisciplinaryReporterRole | string;
  isAnonymousReporter?: boolean;
  reporterCourse: string;
  reporterYearLevel: string;
  reporterContactNumber?: string;
  reportedStudentName: string;
  reportedStudentId?: string;
  reportedStudentCourse?: string;
  reportedStudentYearLevel?: string;
  incidentType: IncidentType | string;
  description: string;
  location: string;
  actionTaken?: DisciplinaryActionTaken | string;
  actionTakenOther?: string;
  evidenceFileName?: string;
  evidenceUrl?: string;
  submittedAt: string;
  status: DisciplinaryReportStatus;
  investigationNotes?: string;
  declarationAccepted: boolean;
  linkedRecordId?: string;
}

export type InterventionReferrerType =
  | 'Faculty'
  | 'Counselor'
  | 'Parents/Guardian'
  | 'Self'
  | 'Peer'
  | 'Others';

export type InterventionReasonType =
  | 'Academic Concerns'
  | 'Behavioral Issues'
  | 'Mental Health Concerns'
  | 'Financial Concerns'
  | 'Family Problems'
  | 'Substance Use'
  | 'Attendance/Absenteeism'
  | 'Peer Conflict'
  | 'Others';

export type InterventionStrategyType =
  | 'Academic Advising'
  | 'Counseling Services'
  | 'Referral to Guidance Counselor'
  | 'Peer Mediation'
  | 'Parent/Guardian Conference'
  | 'Financial Assistance Referral'
  | 'Monitoring and Follow-up'
  | 'Others';

export type InterventionStatus = 'ACTIVE' | 'RESOLVED' | 'FOLLOW_UP_REQUIRED';

export interface InterventionRecord {
  id: string;
  studentId: string;
  studentName: string;
  course: string;
  yearLevel: string;
  contactNumber: string;
  address: string;
  dateOfReferral: string; // Auto date of referral
  referredBy: InterventionReferrerType | string;
  referredByOther?: string;
  nameOfReferrer?: string;
  relationshipToStudent?: string;
  reasons: string[]; // List of selected reasons
  reasonsOther?: string;
  descriptionOfConcerns: string;
  strategies: string[]; // List of selected intervention strategies
  strategiesOther?: string;
  nextSteps: string;
  responsibleParties: string;
  status: InterventionStatus;
  createdAt: string;
  createdBy: string;
  isArchived?: boolean;
}

export interface DormResident {
  id: string;
  studentId: string;
  studentName: string;
  assignedDate: string;
  contactNumber?: string;
}

export interface DormRoom {
  id: string;
  roomNumber: string;
  floor: string;
  wingType?: string; // e.g. "Male Wing", "Female Wing", "Co-Ed Wing", "East Wing"
  capacity: number;
  gender: 'MALE' | 'FEMALE' | 'COED';
  occupiedCount: number;
  status: 'AVAILABLE' | 'FULL' | 'MAINTENANCE';
  residents: DormResident[];
  isArchived?: boolean;
}

export interface DormApplicant {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  address: string;
  reason: string;
  attachmentUrl?: string;
  attachmentName?: string;
  appliedAt: string;
  status: ApplicationStatus;
  assignedRoomNumber?: string;
}

export type DormReportStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export type DormReportIssueType =
  | 'WATER_SHORTAGE'
  | 'BROKEN_FAUCET'
  | 'STALKER'
  | 'ROOMMATE_CONFLICT'
  | 'MAINTENANCE'
  | 'OTHER';

export interface DormReport {
  id: string;
  studentId: string;
  studentName: string;
  roomNumber: string;
  issueType: DormReportIssueType;
  description: string;
  reportedAt: string;
  status: DormReportStatus;
  adminMarkedDone?: boolean;
  studentMarkedDone?: boolean;
  adminNotes?: string;
  completedAt?: string;
}

export interface StudentFeedback {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  content: string;
  submittedAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  module: string;
  performedBy: string;
  details: string;
  timestamp: string;
}

export interface SystemNotification {
  id: string;
  userId: string; // 'ADMIN' or studentId
  title: string;
  message: string;
  type: 'SAFETY' | 'APPOINTMENT' | 'SCHOLARSHIP' | 'DORM' | 'ANNOUNCEMENT' | 'SYSTEM';
  isRead: boolean;
  createdAt: string;
  linkModule?: string;
}

export type ArchiveType =
  | 'ANNOUNCEMENT'
  | 'SCHOLARSHIP'
  | 'REJECTED_SCHOLARSHIP_APPLICATION'
  | 'DORM_APPLICANT'
  | 'DISCIPLINARY'
  | 'DISCIPLINARY_REPORT'
  | 'INTERVENTION'
  | 'DORM_ROOM'
  | 'DORM_RESIDENT'
  | 'STUDENT_RECORD'
  | 'SAFETY_REPORT'
  | 'APPOINTMENT'
  | 'EXPIRED_APPOINTMENT'
  | 'DORM_REPORT';

export interface ArchiveItem {
  id: string;
  originalId: string;
  type: ArchiveType;
  title: string;
  deletedAt: string;
  data: any;
}

export interface EmergencyContact {
  id: string;
  name: string;
  department: string;
  phoneNumber: string;
  availableHours: string;
  icon: string;
}

export type TransactionCategory = 'APPOINTMENT' | 'DORM_REPORT';

export interface TransactionRating {
  id: string;
  transactionId: string;
  category: TransactionCategory;
  studentId: string;
  studentName: string;
  rating: number; // 1 to 5
  ratingLabel: string; // e.g., 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'
  comment?: string;
  createdAt: string;
  titleOrDetails?: string;
}

export interface OsasEvaluationQuestionAnswer {
  questionId: number;
  questionText: string;
  score: number; // 1 to 5
}

export interface OsasServiceEvaluation {
  id: string;
  studentId: string;
  studentName: string;
  answers: OsasEvaluationQuestionAnswer[];
  overallAverage: number;
  overallLabel: string;
  feedbackContent: string;
  submittedAt: string;
}

