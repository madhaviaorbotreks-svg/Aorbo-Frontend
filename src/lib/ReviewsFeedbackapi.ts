import {
  Review,
  ReviewStatus,
  DashboardMetrics,
  Vendor,
  AuditLogEntry
} from "../Type/ReviewTypes";

const BASE_URL = "http://localhost:4000/api";

/* ---------------- REVIEWS ---------------- */

export async function fetchReviews(): Promise<Review[]> {
  const res = await fetch(`${BASE_URL}/reviews`);
  if (!res.ok) throw new Error("Failed to fetch reviews");

  const data = await res.json();

  return data.map(adaptReview);
}

export async function updateReviewStatus(
  reviewId: string,
  status: ReviewStatus,
  reason?: string
): Promise<void> {
  const res = await fetch(`${BASE_URL}/reviews/${reviewId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status, reason })
  });

  if (!res.ok) throw new Error("Failed to update review status");
}

/* ---------------- DASHBOARD ---------------- */

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  const res = await fetch(`${BASE_URL}/dashboard/metrics`);
  if (!res.ok) throw new Error("Failed to fetch dashboard metrics");

  return res.json();
}

/* ---------------- VENDORS ---------------- */

export async function fetchVendors(): Promise<Vendor[]> {
  const res = await fetch(`${BASE_URL}/vendors`);
  if (!res.ok) throw new Error("Failed to fetch vendors");

  return res.json();
}

/* ---------------- AUDIT LOGS ---------------- */

export async function fetchAuditLogs(reviewId: string): Promise<AuditLogEntry[]> {
  const res = await fetch(`${BASE_URL}/reviews/${reviewId}/audit`);
  if (!res.ok) throw new Error("Failed to fetch audit logs");

  return res.json();
}

/* ---------------- ADAPTER ---------------- */

function adaptReview(raw: any): Review {
  return {
    id: raw.id,
    bookingId: raw.booking_id,
    trekId: raw.trek_id,
    trekName: raw.trek_name,
    vendorId: raw.vendor_id,
    vendorName: raw.vendor_name,
    userId: raw.user_id,
    user: {
      id: raw.user.id,
      name: raw.user.name,
      email: raw.user.email,
      avatar: raw.user.avatar,
      status: raw.user.status,
      joinedDate: raw.user.joined_date
    },
    rating: raw.rating,
    content: raw.content,
    highlights: raw.highlights ?? [],
    status: raw.status as ReviewStatus,
    createdAt: raw.created_at,
    flagReason: raw.flag_reason,
    aiAnalysis: raw.ai_analysis,
    auditLog: raw.audit_log ?? []
  };
}
