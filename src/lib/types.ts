export type PipelineStage =
  | "New Inquiry"
  | "AI Qualified"
  | "Consult Booked"
  | "Showed / Consulted"
  | "Package Sold"
  | "90-Day Rebook Due";

export const PIPELINE_STAGES: PipelineStage[] = [
  "New Inquiry",
  "AI Qualified",
  "Consult Booked",
  "Showed / Consulted",
  "Package Sold",
  "90-Day Rebook Due",
];

export type ThemeKey = "gold" | "rose" | "sage" | "onyx";

export interface TreatmentItem {
  id: string;
  name: string;
  category: string;
  priceHint: string;
  avgTicket: number;
  downtime: string;
  rebookDays: number;
  upsellPairing: string;
  description: string;
}

export interface ClinicProfile {
  id: string;
  slug: string;
  name: string;
  websiteUrl: string;
  city: string;
  hours: string;
  consultFee: string;
  theme: ThemeKey;
  googleRating: number;
  reviewCount: number;
  scrapedSummary: string;
  providers: string[];
  treatments: TreatmentItem[];
}

export interface CampaignItem {
  id: string;
  name: string;
  channel: "Instagram Ads" | "IG Bio Link" | "TikTok Organic" | "Google Local";
  utmCampaign: string;
  adSpend: number;
  clicks: number;
  status: "Active" | "Paused";
}

export interface InboxMessage {
  id: string;
  sender: "patient" | "ai" | "staff";
  channel: string;
  body: string;
  timestamp: string;
}

export interface FollowupTask {
  id: string;
  stepType: string;
  scheduledFor: string;
  status: "Sent" | "Scheduled" | "Needs Review";
  messagePreview: string;
}

export interface LeadItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  treatment: string;
  stage: PipelineStage;
  channel: "IG Bio Link" | "Instagram DM" | "Website Widget" | "Meta Lead Ad";
  utmCampaign: string;
  assignedProvider: string;
  requestedSlot: string;
  firstVisit: boolean;
  estValue: number;
  actualValue: number;
  concernNotes: string;
  photoArea?: string;
  afterHours: boolean;
  rebookDueDate: string;
  createdAt: string;
  messages: InboxMessage[];
  followups: FollowupTask[];
}

export interface ReviewItem {
  id: string;
  patientName: string;
  rating: number;
  treatment: string;
  quote: string;
  date: string;
  postedToIg: boolean;
}
