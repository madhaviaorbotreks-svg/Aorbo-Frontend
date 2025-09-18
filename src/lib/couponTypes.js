// Type definitions for the coupon management system

// Vendor interface
export const Vendor = {
  id: Number,
  name: String,
  email: String,
  vendor_type: String, // "normal" | "premium"
  created_at: String,
  updated_at: String,
};

// Trek interface
export const Trek = {
  id: Number,
  vendor_id: Number,
  name: String,
  departure_date: String,
  status: String, // "active" | "expired" | "cancelled"
  bookings_started: Boolean,
  created_at: String,
  updated_at: String,
};

// Coupon interface
export const Coupon = {
  id: Number,
  vendor_id: Number,
  coupon_code: String,
  discount_type: String, // "flat" | "percentage" | "conditional" | "group"
  discount_value: Number,
  valid_from: String,
  valid_until: String,
  status: String, // "available" | "assigned" | "expired"
  coupon_category: String, // "normal" | "premium"
  created_at: String,
  updated_at: String,
  // Joined fields when fetching with assignments
  assigned_trek_id: Number,
  assigned_trek_name: String,
};

// Coupon Assignment interface
export const CouponAssignment = {
  id: Number,
  coupon_id: Number,
  trek_id: Number,
  vendor_id: Number,
  assigned_at: String,
  unassigned_at: String,
  status: String, // "active" | "unassigned"
};

// Custom Coupon Request interface
export const CustomCouponRequest = {
  id: Number,
  vendor_id: Number,
  discount_type: String, // "flat" | "percentage" | "conditional" | "group"
  discount_value: Number,
  valid_from: String,
  valid_until: String,
  reason: String,
  status: String, // "submitted" | "processed" | "rejected"
  processed_at: String,
  processed_by: Number,
  created_at: String,
};

// Audit Log Entry interface
export const AuditLogEntry = {
  id: Number,
  vendor_id: Number,
  coupon_id: Number,
  trek_id: Number,
  action: String,
  details: Object,
  performed_at: String,
  ip_address: String,
  user_agent: String,
};

// Coupon Stats interface
export const CouponStats = {
  available_coupons: Number,
  assigned_coupons: Number,
  expired_coupons: Number,
  total_active_treks: Number,
};

// Assign Coupon Request interface
export const AssignCouponRequest = {
  coupon_id: Number,
  trek_id: Number,
};

// Reassign Coupon Request interface
export const ReassignCouponRequest = {
  current_coupon_id: Number,
  trek_id: Number,
  new_coupon_id: Number,
};

// Create Custom Coupon Request interface
export const CreateCustomCouponRequest = {
  discount_type: String, // "flat" | "percentage" | "conditional" | "group"
  discount_value: Number,
  valid_from: String,
  valid_until: String,
  reason: String,
};
