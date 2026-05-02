import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { format, differenceInHours, addDays, addHours } from "date-fns";
import {
    Search,
  Download,
  ShieldBan,
  PauseCircle,
  CheckCircle2,
  ArrowLeft,
  Star,
  AlertTriangle,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiCall, apiAdmin } from "@/lib/api";

const DASH = "–";

// Custom rounding function: 0.1-0.5 round down, 0.6-0.9 round up, 0.5 always rounds down
const customRound = (value) => {
  if (value === null || value === undefined || isNaN(value)) return 0;
  const num = parseFloat(value);
  if (isNaN(num)) return 0;
  
  const decimal = Math.abs(num) - Math.floor(Math.abs(num));
  
  // If decimal is 0.5 or less, round down
  if (decimal <= 0.5) {
    return Math.floor(num);
  }
  // If decimal is 0.6 or more, round up
  return Math.ceil(num);
};

const fmtTs = (d) => {
  if (!d) return DASH;
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt.getTime())) return DASH;
  return format(dt, "dd MMM yyyy, hh:mm a");
};
const fmtDate = (d) => {
  if (!d) return DASH;
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt.getTime())) return DASH;
  return format(dt, "dd MMM yyyy");
};
const withTime = (dateStr, t = "dep") => {
  if (!dateStr) return dateStr;
  if (dateStr.includes("T")) return dateStr;
  return `${dateStr}${t === "dep" ? "T08:00:00" : "T18:00:00"}`;
};
const maskPhone = (phone) => {
  if (!phone) return DASH;
  return phone;
};
const maskEmail = (_email) => {
  if (!_email) return DASH;
  return _email;
};
const maskPayment = (detail) => {
  if (!detail) return DASH;
  if (/\d{12,}/.test(detail)) {
    const last4 = detail.slice(-4);
    return `**** **** **** ${last4}`;
  }
  return detail;
};
const normalizeStatus = (status) => {
  if (!status) return "active";
  return String(status).trim().toLowerCase();
};
const formatStatusDisplay = (status) => {
  const normalized = normalizeStatus(status);
  switch (normalized) {
    case "active":
      return "Active";
    case "suspended":
      return "Suspended";
    case "banned":
      return "Banned";
    case "inactive":
      return "Inactive";
    default:
      return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }
};
const formatUserId = (id) => {
  if (id === undefined || id === null) return DASH;
  const num = Number(id);
  if (Number.isFinite(num)) {
    return `U${num.toString().padStart(5, "0")}`;
  }
  return String(id);
};
const mapApiUser = (record) => {
  if (!record) return null;
  const lastBooking = record.last_booking
    ? {
        tbrId:
          record.last_booking.tbr_id ||
          record.last_booking.tbrId ||
          record.last_booking.batch_id ||
          DASH,
        trekName:
          record.last_booking.trek_title ||
          record.last_booking.trekName ||
          DASH,
        bookingId: record.last_booking.id || null,
      }
    : null;
  return {
    id: formatUserId(record.id),
    rawId: record.id,
    joinedAt:
      record.joining_date ||
      record.createdAt ||
      record.created_at ||
      null,
    name: record.name,
    phone: record.phone,
    email: record.email,
    status: formatStatusDisplay(record.status),
    bookingCount:
      typeof record.total_bookings === "number"
        ? record.total_bookings
        : 0,
    lastBooking,
    bookings: [],
    notifications: [],
    tickets: [],
    paymentMethods: [],
    devices: [],
    reviews: [],
    referrals: [],
    emergencyContacts: [],
  };
};
function randPhone(seed) {
  return `+91 9${String(700000000 + seed).slice(1)}`;
}
function randAge(seed) {
  return 18 + seed % 40;
}
function randGender(seed) {
  return seed % 2 ? "Male" : "Female";
}
const maleNames = ["Aarav", "Vivaan", "Aditya", "Kabir", "Reyansh", "Arjun", "Ishaan", "Rohan", "Dev", "Veer"];
const femaleNames = ["Diya", "Anaya", "Aadhya", "Sara", "Anika", "Ira", "Avni", "Meera", "Kiara", "Riya"];
const contactNames = ["Ramesh", "Anita", "Sunita", "Vijay", "Lakshmi", "Suresh", "Meena", "Priya", "Raghu", "Kajal"];
function pickName(g, seed) {
  const arr = g === "Male" ? maleNames : femaleNames;
  return arr[seed % arr.length];
}
function makeBooking(seed, vendor, trek, userName, slots) {
  const baseDate = new Date(2025, (seed % 6) + 3, (seed % 20) + 5);
  const bookedAt = addHours(baseDate, (seed % 8) + 9);
  const departure = addDays(bookedAt, 10);
  const arrival = addDays(departure, (seed % 4) + 2);
  const amount = 4000 + (seed % 6) * 2500;
  const customers = Array.from({ length: slots }).map((_, c) => {
    const gender = randGender(seed + c);
    const name = c === 0 ? userName.split(" ")[0] : pickName(gender, seed + c);
    return { name, age: randAge(seed + c), gender, phone: randPhone(seed + c + 10) };
  });
  const caseType = seed % 5;
  const booking = {
    bookingId: `BK${95000 + seed}`,
    bookedAt: bookedAt.toISOString(),
    vendorId: vendor.id,
    vendorCompany: vendor.name,
    tbrId: `TBR${9100 + seed}`,
    trekName: trek,
    slots,
    customers,
    departure: departure.toISOString(),
    arrival: arrival.toISOString(),
    durationDays: Math.max(2, seed % 4 + 2),
    amount,
  };
  if (caseType <= 1) booking.cancelInfo = { by: caseType === 1 ? "Customer" : "Vendor", date: addDays(departure, -1).toISOString() };
  if (caseType >= 2 && caseType <= 3) {
    booking.disputeDate = addDays(arrival, 1).toISOString();
    booking.refundAmount = caseType === 2 ? amount : 0;
    booking.disputeStatus = caseType === 2 ? "Resolved (User Won)" : "Resolved (Vendor Won)";
  }
  if (caseType === 0) {
    booking.refundAmount = amount;
  }
  return booking;
}
const BASE_USERS = [
  {
    id: "U10023",
    joinedAt: "2025-10-22T10:30:00",
    name: "Rahul Mehta",
    phone: "+91 9999999999",
        email: "rahul@email.com",
        status: "Active",
    bookingCount: 3,
    lastActivity: "2025-10-19T09:00:00",
    referredBy: { code: "REF-AG21", userId: "U10026" },
    profile: { dob: "1996-06-15", gender: "Male", previousEmails: [{ email: "rahul.old@mail.com", updatedAt: "2025-10-12T12:00:00" }], state: "Maharashtra" },
    emergencyContacts: [{ sl: 1, name: "Ramesh Mehta", phone: "+91 9876543211", updatedAt: "2025-10-12T15:10:00", primary: true }, { sl: 2, name: "Anita Mehta", phone: "+91 9876543212", updatedAt: "2025-10-12T15:12:00", primary: false }],
    bookings: [
      makeBooking(1, { id: "VEND1020", name: "TrekNova" }, "Triund Trek", "Rahul Mehta", 1),
      makeBooking(2, { id: "VEND1001", name: "HikePro" }, "Har Ki Dun", "Rahul Mehta", 2),
      makeBooking(3, { id: "VEND1111", name: "SummitGo" }, "Kheerganga", "Rahul Mehta", 3),
    ],
    notifications: [
      { time: "2025-06-01T10:05:00", type: "Booking Confirmation", category: "Auto Push", message: "Your booking has been confirmed", status: "delivered" },
      { time: "2025-06-08T10:00:00", type: "Reminder", category: "Reminder", message: "Your trek starts in 2 days", status: "delivered" },
      { time: "2025-06-09T18:00:00", type: "Offer", category: "Promotional", message: "Flat 10% off on next trek", status: "sent" },
    ],
    paymentMethods: [{ type: "UPI", details: "rahul@okaxis", addedOn: "2025-03-01", lastUsed: "2025-05-20", status: "Active", isDefault: true }, { type: "Card", details: "**** **** **** 4321", addedOn: "2025-03-01", lastUsed: "2025-07-20", status: "Active" }, { type: "NetBanking", details: "HDFC-XXXX-1122", addedOn: "2025-03-10", status: "Active" }],
  },
  { id: "U10025", joinedAt: "2025-10-15T11:10:00", name: undefined, phone: "+91 7777777777", email: undefined, status: "Active", bookingCount: 0, lastActivity: undefined },
  {
    id: "U10026",
    joinedAt: "2025-10-10T18:25:00",
    name: "Kiran Reddy",
    phone: "+91 9999991111",
    email: "kiran@mail.com",
        status: "Active",
    bookingCount: 2,
    lastActivity: "2025-10-16T09:00:00",
    bookings: [makeBooking(30, { id: "VEND2001", name: "TrekNova" }, "Valley of Flowers", "Kiran Reddy", 2), makeBooking(31, { id: "VEND2002", name: "HikePro" }, "Sandakphu", "Kiran Reddy", 1)],
    paymentMethods: [{ type: "Card", details: "**** **** **** 9988", addedOn: "2025-02-01", lastUsed: "2025-08-05", status: "Active", isDefault: true }, { type: "UPI", details: "kiran@oksbi", addedOn: "2025-02-10", status: "Active" }],
  },
];
function makeUsers(total) {
  const vendors = [{ id: "VEND4010", name: "PeakPath" }, { id: "VEND4011", name: "TrailHub" }, { id: "VEND4012", name: "AltAir" }, { id: "VEND4013", name: "Summiters" }];
  const treks = ["Hampta Pass", "Roopkund", "Kashmir Great Lakes", "Kedarkantha", "Dz\u00FCkou Valley", "Goechala", "Brahmatal", "Tarsar Marsar"];
  const users = [];
  const heavy20 = 8;
  const mid10 = 30;
  const bookedMin = 40;
  for (let i = 0; i < total; i++) {
    const idx = 10100 + i;
    const id = `U${idx}`;
    const gender = randGender(idx);
    const name = `${pickName(gender, idx)} ${["Sharma", "Kumar", "Iyer", "Rao", "Verma"][i % 5]}`;
    const phone = randPhone(idx);
    let bookings = [];
    let bookingUsers = i < bookedMin;
    let count = 0;
    if (i < heavy20) count = 22 + i % 4;
    else if (i < heavy20 + mid10) count = 11 + i % 6;
    else if (bookingUsers) count = 2 + i % 4;
    if (bookingUsers) {
      const vendor = vendors[i % vendors.length];
      for (let j = 0; j < count; j++) {
        const trek = treks[(i + j) % treks.length];
        const slots = j % 3 + 1;
        bookings.push(makeBooking(idx * 100 + j, vendor, trek, name, slots));
      }
    }
    let email;
    let finalName;
    let profile;
    if (bookingUsers) {
      email = `${name.split(" ")[0].toLowerCase()}${idx}@mail.com`;
      finalName = name;
      profile = { dob: `19${80 + i % 20}-0${i % 9 + 1}-1${i % 9}`, gender, state: ["MH", "KA", "DL", "TG"][i % 4], previousEmails: [{ email: `${name.split(" ")[0].toLowerCase()}@oldmail.com`, updatedAt: `2025-0${i % 6 + 1}-1${i % 9}T11:00:00` }] };
    } else {
      const fillAll = i % 4 === 0;
      if (fillAll) {
        email = `${name.split(" ")[0].toLowerCase()}${idx}@mail.com`;
        finalName = name;
        profile = { dob: `19${80 + i % 20}-0${i % 9 + 1}-1${i % 9}`, gender, state: ["MH", "KA", "DL", "TG"][i % 4], previousEmails: [] };
      } else {
        email = undefined;
        finalName = undefined;
        profile = undefined;
      }
    }
    const pm = bookingUsers ? [{ type: "UPI", details: `${name.split(" ")[0].toLowerCase()}@okhdfc`, addedOn: "2025-01-01", lastUsed: "2025-08-01", status: "Active", isDefault: true }, { type: "Card", details: `**** **** **** ${(5000 + (i % 400)).toString().slice(-4)}`, addedOn: "2025-01-05", lastUsed: "2025-08-02", status: "Active" }, { type: "NetBanking", details: `${["HDFC", "SBI", "ICICI"][i % 3]}-XXXX-${1100 + i % 400}`, addedOn: "2025-02-01", status: "Active" }] : [];
    const devices = [
      { device: "Android Phone", platform: "Android", osBrowser: "Android 14 / App v2.4", ip: `103.211.${i}.78`, location: "IN", loginAt: `2025-10-1${i % 9}T08:1${i % 6}:00`, status: "Success", active: i % 2 === 0 },
      { device: "iPhone 14 Pro", platform: "iOS", osBrowser: "iOS 17 / Safari", ip: `13.71.${i}.22`, location: "IN", loginAt: `2025-10-1${(i + 2) % 9}T10:0${i % 6}:00`, status: i % 5 === 0 ? "Failed" : "Success", active: i % 5 !== 0 && i % 3 === 0 },
      { device: "Windows PC", platform: "Web", osBrowser: "Windows / Edge 124", ip: `172.16.${i}.5`, location: "IN", loginAt: `2025-10-2${i % 9}T12:2${i % 6}:00`, status: "Success", active: i % 4 === 0 },
    ];
    const emergency = [{ sl: 1, name: `${contactNames[i % contactNames.length]} ${["Mehta", "Reddy", "Khan", "Roy"][i % 4]}`, phone: phone.replace("9", "8"), updatedAt: `2025-0${i % 6 + 1}-1${i % 9}T0${i % 9}:10:00`, primary: true }];
    const reviews = bookings.slice(0, Math.min(3, bookings.length)).map((b, ri) => ({ reviewId: `R${idx}${ri}`, bookingId: b.bookingId, trekId: b.tbrId, trekName: b.trekName, rating: ri % 5 + 1, comment: ["Great trek", "Well organized", "Could be better", "Amazing views"][ri % 4], date: b.arrival, moderation: ri % 3 === 0 ? "Hidden" : "Visible" }));
    const tickets = [];
    bookings.forEach((b, bi) => {
      if (b.disputeStatus || b.cancelInfo) {
        tickets.push({ id: `TKT${idx}${bi}`, created: b.bookedAt, bookingId: b.bookingId, tbrId: b.tbrId, category: b.disputeStatus ? "Booking" : "Payment", subject: b.disputeStatus ? "Dispute raised" : "Refund status", status: b.disputeStatus ? "Open" : "Resolved", agent: bi % 2 ? "AGT18" : undefined, agentName: bi % 2 ? "Agent Rao" : undefined, lastUpdate: b.disputeDate || b.cancelInfo?.date || b.bookedAt, priority: ["High", "Med", "Low", "Critical"][bi % 4], resolvedAt: b.disputeStatus ? undefined : b.cancelInfo?.date });
      }
    });
    const notifications = bookings.length ? [
      { time: bookings[0].bookedAt, type: "Booking Confirmation", category: "Auto Push", message: `Your booking ${bookings[0].bookingId} is confirmed`, status: "delivered" },
      { time: addDays(new Date(bookings[0].departure), -2).toISOString(), type: "Reminder", category: "Reminder", message: "Your trek starts in 2 days", status: "delivered" },
    ] : [];
    users.push({ id, joinedAt: `2025-0${i % 9 + 1}-1${i % 9}T0${i % 9}:3${i % 6}:00`, name: finalName, phone, email, status: "Active", bookingCount: bookings.length, lastActivity: bookings[0]?.bookedAt, referredBy: i % 5 === 0 ? { code: `REF-${120 + i}`, userId: "U10023" } : undefined, profile, bookings: bookings.length ? bookings : undefined, emergencyContacts: emergency, paymentMethods: pm, devices, reviews, tickets, notifications });
  }
  return users;
}
const USERS = (() => {
  const more = makeUsers(75);
  const arr = [...BASE_USERS, ...more];
  const byId = {};
  arr.forEach((u) => {
    byId[u.id] = u;
    u.referrals = [];
  });
  arr.forEach((u) => {
    if (u.referredBy?.userId && byId[u.referredBy.userId]) {
      const ref = byId[u.referredBy.userId];
      const first = (u.bookings || [])[0];
      ref.referrals.push({ userId: u.id, phone: u.phone || "", usedDate: u.joinedAt, firstBookingDone: !!first, rewardAmount: first ? 100 : undefined, usedAmount: first ? 50 : 0, firstBooking: first ? { tbrId: first.tbrId, bookingId: first.bookingId, date: first.bookedAt } : undefined });
    }
  });
  return arr;
})();
const statusBadge = (s) => {
  switch (s) {
    case "Active":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "Suspended":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "Banned":
      return "bg-rose-100 text-rose-700 border-rose-200";
    default:
      return "bg-slate-200 text-slate-700 border-slate-300";
  }
};
const txBadge = (s) => s === "Success" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : s === "Refunded" ? "bg-sky-100 text-sky-700 border-sky-200" : s === "Pending" ? "bg-amber-100 text-amber-700 border-amber-200" : "bg-rose-100 text-rose-700 border-rose-200";
const txRowBg = (s) => s === "Success" ? "bg-emerald-50/40" : s === "Refunded" ? "bg-sky-50/40" : s === "Pending" ? "bg-amber-50/40" : "bg-rose-50/40";
function severityBadge(level) {
  switch (level) {
    case "low":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "medium":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "high":
      return "bg-orange-100 text-orange-700 border-orange-200";
    case "critical":
      return "bg-rose-100 text-rose-700 border-rose-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState({});
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [hasBookingsFilter, setHasBookingsFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [summary, setSummary] = useState(null);
  const [paginationInfo, setPaginationInfo] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    itemsPerPage: 10,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);
  const [activeUser, setActiveUser] = useState(null);
  const jumpTarget = useRef(null);
  const [openTriggers, setOpenTriggers] = useState(false);
  const [selectedTrigger, setSelectedTrigger] = useState(null);
  const [resolved, setResolved] = useState(new Set());
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(pageSize));
      const trimmedQuery = query.trim();
      if (trimmedQuery) {
        params.set("search", trimmedQuery);
      }
      if (statusFilter && statusFilter !== "All") {
        params.set("status", normalizeStatus(statusFilter));
      }
      if (hasBookingsFilter === "Yes") {
        params.set("hasBookings", "yes");
      } else if (hasBookingsFilter === "No") {
        params.set("hasBookings", "no");
      }
      const queryString = params.toString();
      const endpoint = queryString
        ? `/api/admin/users?${queryString}`
        : "/api/admin/users";
      const response = await apiCall(endpoint);
      const mapped =
        Array.isArray(response?.data) && response.data.length
          ? response.data.map(mapApiUser).filter(Boolean)
          : [];
      setUsers(mapped);
      setSummary(response?.summary || null);
      const normalizedPagination = response?.pagination
        ? {
            currentPage:
              Number(response.pagination.currentPage) || Number(page) || 1,
            totalPages:
              Number(response.pagination.totalPages) ||
              Math.max(1, Math.ceil(mapped.length / Math.max(pageSize, 1))),
            totalCount:
              Number(response.pagination.totalCount) || mapped.length || 0,
            itemsPerPage:
              Number(response.pagination.itemsPerPage) || Number(pageSize) || 10,
          }
        : {
            currentPage: page,
            totalPages: Math.max(
              1,
              Math.ceil(mapped.length / Math.max(pageSize, 1)),
            ),
            totalCount: mapped.length,
            itemsPerPage: pageSize,
          };
      setPaginationInfo(normalizedPagination);
      if (normalizedPagination.currentPage !== page) {
        setPage(normalizedPagination.currentPage);
      }
      setSelected({});
      setUsingFallback(false);
    } catch (err) {
      console.error("Error fetching admin users:", err);
      setError(err?.message || "Failed to fetch users");
      if (!usingFallback && USERS.length) {
        setUsers(USERS);
        setSummary(null);
        setPaginationInfo({
          currentPage: page,
          totalPages: Math.max(
            1,
            Math.ceil(USERS.length / Math.max(pageSize, 1)),
          ),
          totalCount: USERS.length,
          itemsPerPage: pageSize,
        });
        setSelected({});
        setUsingFallback(true);
      }
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, query, statusFilter, hasBookingsFilter, usingFallback]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
  const filtered = useMemo(() => {
    if (!usingFallback) {
      return users;
    }
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter !== "All" && u.status !== statusFilter) return false;
      const bookingCount = getBookingCount(u);
      if (hasBookingsFilter === "Yes" && bookingCount <= 0) return false;
      if (hasBookingsFilter === "No" && bookingCount > 0) return false;
      if (!q) return true;
      return [u.id, u.name, u.email, u.phone]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [users, usingFallback, query, statusFilter, hasBookingsFilter]);
  const totalPages = usingFallback
    ? Math.max(1, Math.ceil(filtered.length / Math.max(pageSize, 1)))
    : Math.max(1, paginationInfo.totalPages || 1);
  const paged = useMemo(() => {
    if (usingFallback) {
      return filtered.slice((page - 1) * pageSize, page * pageSize);
    }
    return filtered;
  }, [filtered, page, pageSize, usingFallback]);
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [query, statusFilter, hasBookingsFilter]);
  const allChecked = paged.length > 0 && paged.every((u) => selected[u.id]);
  const indeterminate = paged.some((u) => selected[u.id]) && !allChecked;
  const toggleAll = () => {
    const next = { ...selected };
    const eligible = paged;
    const allEligChecked =
      eligible.length > 0 && eligible.every((u) => next[u.id]);
    eligible.forEach((u) => {
      next[u.id] = !allEligChecked;
    });
    setSelected(next);
  };
  const doAction = async (action) => {
    const ids = Object.entries(selected)
      .filter(([, v]) => v)
      .map(([k]) => k);
    if (!ids.length) return;
    const targetStatus =
      action === "ban"
        ? "banned"
        : action === "suspend"
          ? "suspended"
          : "active";
    const payloadIds = ids
      .map((formattedId) => {
        const user = users.find((u) => u.id === formattedId);
        if (user?.rawId !== undefined && user?.rawId !== null) {
          return user.rawId;
        }
        const match = formattedId.match(/\d+/g);
        if (!match) return null;
        const parsed = parseInt(match.join(""), 10);
        return Number.isNaN(parsed) ? null : parsed;
      })
      .filter((value) => value !== null);

    if (!payloadIds.length) {
      return;
    }

    try {
      await apiAdmin.updateUserStatuses(payloadIds, targetStatus);
      setSelected({});
      await fetchUsers();
    } catch (error) {
      console.error("Error updating customer status:", error);
    }
  };
  const exportCSV = (rows) => {
    const header = [
      "User ID",
      "Joined Date",
      "Name",
      "Contact Details",
      "Status",
      "Booking Count",
      "Last Booking Info",
    ];
    const body = rows.map((u) => {
      const last = getLastBooking(u);
      const lastInfo = last
        ? `${last.tbrId || DASH} - ${last.trekName || DASH}`
        : DASH;
      return [
        u.id,
        fmtTs(u.joinedAt),
        u.name || DASH,
        `${maskPhone(u.phone)}, ${maskEmail(u.email)}`,
        u.status,
        String(getBookingCount(u)),
        lastInfo,
      ];
    });
    const csv = [header, ...body]
      .map((r) =>
        r
          .map((c) => `"${String(c).replaceAll('"', '""')}"`)
          .join(","),
      )
      .join("\n");
    const csvWithBom = `\uFEFF${csv}`;
    const blob = new Blob([csvWithBom], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `users_export_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const openUser = (u, targetSection) => {
    setActiveUser(u);
    jumpTarget.current = targetSection || null;
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const counts = useMemo(() => {
    if (!usingFallback && summary) {
      const statuses = summary.statuses || {};
      return {
        total:
          summary.total ?? paginationInfo.totalCount ?? users.length ?? 0,
        Active:
          statuses.active ?? statuses.Active ?? statuses.ACTIVE ?? 0,
        Suspended:
          statuses.suspended ?? statuses.Suspended ?? statuses.SUSPENDED ?? 0,
        Banned:
          statuses.banned ?? statuses.Banned ?? statuses.BANNED ?? 0,
      };
    }
    const derived = { total: filtered.length, Active: 0, Suspended: 0, Banned: 0 };
    filtered.forEach((u) => {
      if (derived[u.status] === undefined) {
        derived[u.status] = 0;
      }
      derived[u.status] += 1;
    });
    return derived;
  }, [summary, paginationInfo.totalCount, users, filtered, usingFallback]);
  const triggers = useMemo(() => {
    const arr = [];
    const now = new Date();
    users.forEach((u) => {
      const last30 = new Date(now.getTime() - 30 * 24 * 3600 * 1000);
      const last90 = new Date(now.getTime() - 90 * 24 * 3600 * 1000);
      const bks = u.bookings || [];
      const cancels = bks.filter((b) => b.cancelInfo && new Date(b.cancelInfo.date) >= last30);
      if (cancels.length > 3) {
        arr.push({ id: `TR-CANC-${u.id}`, type: "Excessive Cancellations", userId: u.id, severity: "medium", detectedAt: cancels[0].cancelInfo.date, summary: `${cancels.length} cancellations in last 30 days`, proofs: cancels.slice(0, 5).map((c) => ({ label: "Booking", value: `${c.bookingId} \u2022 ${fmtTs(c.cancelInfo.date)} \u2022 By ${c.cancelInfo.by}` })), autoAction: null });
      }
      const fails = (u.devices || []).filter((d) => d.status === "Failed");
      if (fails.length >= 8) {
        arr.push({ id: `TR-BRUTE-${u.id}`, type: "Brute Force", userId: u.id, severity: "critical", detectedAt: fails[0].loginAt, summary: `${fails.length} failed login attempts`, proofs: fails.slice(0, 5).map((f) => ({ label: "Failed Login", value: `${fmtTs(f.loginAt)} \u2022 ${f.ip} \u2022 ${f.location}` })), autoAction: "Banned" });
      } else if (fails.length >= 4) {
        arr.push({ id: `TR-BRUTE-${u.id}`, type: "Brute Force", userId: u.id, severity: "high", detectedAt: fails[0].loginAt, summary: `${fails.length} failed login attempts`, proofs: fails.slice(0, 5).map((f) => ({ label: "Failed Login", value: `${fmtTs(f.loginAt)} \u2022 ${f.ip} \u2022 ${f.location}` })), autoAction: null });
      }
      const locs = new Set((u.devices || []).map((d) => d.location));
      if (locs.size >= 4 && (u.devices || []).length >= 5) {
        arr.push({ id: `TR-MAL-${u.id}`, type: "Malware", userId: u.id, severity: "high", detectedAt: (u.devices || [])[0].loginAt, summary: `Suspicious sessions across ${locs.size} locations`, proofs: (u.devices || []).slice(0, 5).map((d) => ({ label: "Session", value: `${d.platform} \u2022 ${fmtTs(d.loginAt)} \u2022 ${d.ip} \u2022 ${d.location}` })), autoAction: "Banned" });
      }
      const recent = bks.filter((b) => new Date(b.bookedAt) >= last90);
      const refundedCount = recent.filter((b) => (b.cancelInfo || (b.disputeStatus && b.disputeStatus.includes("User Won"))) && (b.refundAmount || 0) > 0).length;
      if (recent.length >= 5 && refundedCount / recent.length >= 0.6) {
        arr.push({ id: `TR-ABUSE-${u.id}`, type: "Misbehaviour", userId: u.id, severity: "high", detectedAt: recent[0].bookedAt, summary: `High refund ratio (${refundedCount}/${recent.length}) in last 90 days`, proofs: recent.slice(0, 5).map((b) => ({ label: "Booking", value: `${b.bookingId} \u2022 ${b.tbrId} \u2022 Refund \u20B9${(b.refundAmount || 0).toLocaleString()}` })), autoAction: "Suspended" });
      }
      const vendorWon = bks.filter((b) => b.disputeStatus?.includes("Vendor Won")).length;
      if (vendorWon >= 3) {
        arr.push({ id: `TR-MIS-${u.id}`, type: "Misbehaviour", userId: u.id, severity: "medium", detectedAt: bks[0]?.bookedAt || u.joinedAt, summary: `${vendorWon} disputes resolved in vendor's favour`, proofs: bks.filter((b) => b.disputeStatus?.includes("Vendor Won")).slice(0, 5).map((b) => ({ label: "Dispute", value: `${b.bookingId} \u2022 ${b.tbrId} \u2022 ${b.disputeStatus}` })), autoAction: null });
      }
    });
    return arr.filter((t) => !resolved.has(t.id));
  }, [users, resolved]);
  useEffect(() => {
    const toBan = triggers.filter((t) => t.autoAction === "Banned");
    const toSuspend = triggers.filter((t) => t.autoAction === "Suspended");
    if (toBan.length || toSuspend.length) {
      setUsers((prev) => prev.map((u) => toBan.some((t) => t.userId === u.id) ? ({ ...u, status: "Banned" }) : toSuspend.some((t) => t.userId === u.id) ? ({ ...u, status: "Suspended" }) : u));
    }
  }, [triggers]);
  const selectedUsers = useMemo(
    () => users.filter((u) => selected[u.id]),
    [users, selected],
  );
  const allActiveSel = selectedUsers.length > 0 && selectedUsers.every((u) => u.status === "Active");
  const allBannedSel = selectedUsers.length > 0 && selectedUsers.every((u) => u.status === "Banned");
  const allSuspendedSel =
    selectedUsers.length > 0 &&
    selectedUsers.every((u) => u.status === "Suspended");
    return (
    <>
      {!activeUser ? (
        <main className="w-full space-y-5 px-1 pb-4 pt-1 sm:px-2">
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
              <h1 className="text-3xl font-bold leading-tight text-foreground whitespace-nowrap">User Management</h1>
              <p className="text-sm text-muted-foreground whitespace-nowrap">Manage all users, their activity and support tickets</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
              <div className="relative w-full sm:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  aria-label="Search users"
                  placeholder="Search name, email, phone, ID"
                  className="pl-9"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                </div>
              <Button variant="outline" onClick={() => exportCSV(filtered)}>
                <Download className="h-4 w-4" /> Export
                        </Button>
                </div>
            </div>

          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border/50 bg-card/70 p-3 shadow-sm">
            <div className="flex items-center gap-2">
              <Checkbox
                aria-label="Select all on page"
                checked={allChecked}
                onCheckedChange={toggleAll}
                className={cn(indeterminate && "data-[state=indeterminate]:opacity-100")}
              />
              <span className="text-sm text-muted-foreground">Select All</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {allActiveSel && (
                <>
                  <ConfirmButton
                    label="Ban Selected"
                    icon={<ShieldBan className="h-4 w-4" />}
                    confirmText="Ban selected users?"
                    onConfirm={() => doAction("ban")}
                    variant="destructive"
                  />
                  <ConfirmButton
                    label="Suspend Selected"
                    icon={<PauseCircle className="h-4 w-4" />}
                    confirmText="Suspend selected users?"
                    onConfirm={() => doAction("suspend")}
                    variant="outline"
                  />
                </>
              )}
              {allBannedSel && (
                <ConfirmButton
                  label="Unban/Activate Selected"
                  icon={<CheckCircle2 className="h-4 w-4" />}
                  confirmText="Activate selected users?"
                  onConfirm={() => doAction("activate")}
                />
              )}
              {allSuspendedSel && (
                <>
                  <ConfirmButton
                    label="Unsuspend/Activate Selected"
                    icon={<CheckCircle2 className="h-4 w-4" />}
                    confirmText="Activate selected users?"
                    onConfirm={() => doAction("activate")}
                  />
                  <ConfirmButton
                    label="Ban Selected"
                    icon={<ShieldBan className="h-4 w-4" />}
                    confirmText="Ban selected users?"
                    onConfirm={() => doAction("ban")}
                    variant="destructive"
                  />
                </>
              )}
                        </div>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Suspended">Suspended</SelectItem>
                  <SelectItem value="Banned">Banned</SelectItem>
                </SelectContent>
              </Select>
              <Select value={hasBookingsFilter} onValueChange={(v) => setHasBookingsFilter(v)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Has Bookings" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Yes">Has Bookings</SelectItem>
                  <SelectItem value="No">No Bookings</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() => setOpenTriggers(true)}
                className="relative"
              >
                <AlertTriangle className="mr-2 h-4 w-4 text-rose-600" /> Triggers
                {triggers.length > 0 && (
                  <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-rose-600 text-[10px] font-semibold text-white">
                    {triggers.length}
                  </span>
                )}
                            </Button>
                        </div>
                    </div>

          <MainList
            paged={paged}
            selected={selected}
            setSelected={setSelected}
            allChecked={allChecked}
            toggleAll={toggleAll}
            openUser={openUser}
            page={page}
            setPage={setPage}
            totalPages={totalPages}
            pageSize={pageSize}
            setPageSize={setPageSize}
            counts={counts}
            loading={loading}
            error={error}
          />
        </main>
      ) : (
        <UserDetailPage
          user={activeUser}
          onBack={() => setActiveUser(null)}
          jumpTargetRef={jumpTarget}
        />
      )}

      <Sheet open={openTriggers} onOpenChange={setOpenTriggers}>
        <SheetContent side="right" className="w-[520px] sm:w-[560px]">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-rose-600" /> Trigger Alerts
            </SheetTitle>
          </SheetHeader>
          <div className="mt-3 space-y-3">
            {triggers.length === 0 && (
              <div className="text-sm text-muted-foreground">No active alerts.</div>
            )}
            {triggers.map((t) => (
              <div key={t.id} className="rounded-md border p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className={cn("border", severityBadge(t.severity))}>{t.type}</Badge>
                    <span className="text-xs text-slate-500">{fmtTs(t.detectedAt)}</span>
                  </div>
                                        <Badge
                    className={cn(
                      "border",
                      t.autoAction
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-slate-100 text-slate-700 border-slate-200",
                    )}
                  >
                    {t.autoAction ? `Auto: ${t.autoAction}` : "Manual"}
                  </Badge>
                </div>
                <div className="mt-1 text-sm">
                  <b>User:</b> {t.userId} • {t.summary}
                </div>
                <div className="mt-2 grid gap-1 text-xs text-slate-700">
                  {t.proofs.map((p, i) => (
                    <div key={i} className="flex justify-between gap-2">
                      <span className="text-slate-500">{p.label}</span>
                      <span className="font-medium">{p.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button size="sm" onClick={() => setSelectedTrigger(t)} variant="outline">
                    View report
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() =>
                      setUsers((prev) =>
                        prev.map((u) => (u.id === t.userId ? { ...u, status: "Banned" } : u)),
                      )
                    }
                  >
                    Ban now
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setResolved(new Set([...Array.from(resolved), t.id]))}
                  >
                    Mark resolved
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </SheetContent>
      </Sheet>

      <Dialog open={!!selectedTrigger} onOpenChange={(o) => !o && setSelectedTrigger(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-rose-600" /> {selectedTrigger?.type} • {selectedTrigger?.userId}
            </DialogTitle>
            <DialogDescription>
              Detected {selectedTrigger ? fmtTs(selectedTrigger.detectedAt) : ""} • Severity: {selectedTrigger?.severity}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div>
              <b>Summary:</b> {selectedTrigger?.summary}
            </div>
            <div className="rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-muted/30">
                  <tr>
                    <Th>Proof</Th>
                    <Th>Value</Th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTrigger?.proofs.map((p, i) => (
                    <tr key={i} className="border-b">
                      <Td>{p.label}</Td>
                      <Td>{p.value}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  if (selectedTrigger) {
                    const uid = selectedTrigger.userId;
                    setUsers((prev) =>
                      prev.map((u) => (u.id === uid ? { ...u, status: "Banned" } : u)),
                    );
                  }
                }}
              >
                Ban user
              </Button>
                                                <Button
                variant="outline"
                onClick={() => {
                  if (selectedTrigger) {
                    const uid = selectedTrigger.userId;
                    const u = users.find((x) => x.id === uid);
                    if (u) {
                      const sec =
                        selectedTrigger.type === "Brute Force" ||
                        selectedTrigger.type === "Malware"
                          ? "devices"
                          : selectedTrigger.type === "Excessive Cancellations"
                            ? "bookings"
                            : "support-tickets";
                      setOpenTriggers(false);
                      setSelectedTrigger(null);
                      openUser(u, sec);
                    }
                  }
                }}
              >
                Open user
                                                </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
function getBookingCount(u) {
  if (!u) return 0;
  if (typeof u.bookingCount === "number") {
    return u.bookingCount;
  }
  return Array.isArray(u.bookings) ? u.bookings.length : 0;
}
function getLastBooking(u) {
  if (!u) return null;
  if (u.lastBooking) {
    return {
      ...u.lastBooking,
      tbrId:
        u.lastBooking.tbrId ??
        u.lastBooking.tbr_id ??
        u.lastBooking.tbr ??
        null,
      trekName:
        u.lastBooking.trekName ??
        u.lastBooking.trek_title ??
        u.lastBooking.trek_name ??
        null,
      bookingId:
        u.lastBooking.bookingId ??
        u.lastBooking.booking_id ??
        u.lastBooking.id ??
        null,
    };
  }
  const arr = u.bookings || [];
  if (!arr.length) return null;
  const sorted = [...arr].sort(
    (a, b) =>
      new Date(withTime(b.bookedAt || b.departure || "", "dep") || 0).getTime() -
      new Date(withTime(a.bookedAt || a.departure || "", "dep") || 0).getTime(),
  );
  return sorted[0];
}
function MainList({ paged, selected, setSelected, allChecked, toggleAll, openUser, page, setPage, totalPages, pageSize, setPageSize, counts, loading, error }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <OverviewCard label="Total Users" value={counts.total} className="from-indigo-50 to-teal-50" />
        <OverviewCard label="Active" value={counts.Active} className="from-emerald-50 to-emerald-100" />
        <OverviewCard label="Suspended" value={counts.Suspended} className="from-amber-50 to-amber-100" />
        <OverviewCard label="Banned" value={counts.Banned} className="from-rose-50 to-rose-100" />
      </div>

      <div className="overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm">
        <div className="max-h-[60vh] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-card">
              <tr className="text-left text-xs text-muted-foreground">
                <th className="w-10 px-4 py-3"><Checkbox aria-label="Select all on page" checked={allChecked} onCheckedChange={toggleAll} /></th>
                <Th>User ID</Th><Th>Joined Date</Th><Th>Name</Th><Th>Contact Details</Th><Th>Status</Th><Th>Bookings</Th><Th>Last Booking Info</Th>
              </tr>
            </thead>
            <tbody>
              {paged.map((u, i) => {
                const last = getLastBooking(u);
                const lastInfo = last
                  ? `${last.tbrId || DASH} • ${last.trekName || DASH}`
                  : DASH;
                return (
                  <tr
                    key={u.id}
                    tabIndex={0}
                    aria-label={`Open ${u.id}`}
                    onClick={() => openUser(u)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") openUser(u);
                    }}
                    className={cn(
                      "group cursor-pointer border-b transition-all hover:bg-[#E0F2FE]/60 hover:shadow-sm focus:bg-[#E0F2FE]/60",
                      i % 2 === 0 ? "bg-card" : "bg-muted/30",
                    )}
                  >
                    <td className="px-4 py-3 align-middle" onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        aria-label={`Select ${u.id}`}
                        checked={!!selected[u.id]}
                        onCheckedChange={(v) =>
                          setSelected((s) => ({
                            ...s,
                            [u.id]: !!v,
                          }))
                        }
                      />
                    </td>
                    <Td>{u.id}</Td>
                    <Td>{fmtTs(u.joinedAt)}</Td>
                    <Td>{u.name || DASH}</Td>
                    <Td>{maskPhone(u.phone)}, {maskEmail(u.email)}</Td>
                    <Td><Badge className={cn("border", statusBadge(u.status))}>{u.status}</Badge></Td>
                    <Td className="tabular-nums">{getBookingCount(u)}</Td>
                    <Td>{lastInfo}</Td>
                  </tr>
                );
              })}
              {loading && paged.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-muted-foreground">
                    Loading users...
                  </td>
                </tr>
              )}
              {!loading && error && paged.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-rose-500">
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && paged.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-muted-foreground">
                    No users match your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col gap-3 border-t border-border/40 bg-card/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious onClick={() => page > 1 && setPage(Math.max(1, page - 1))} />
              </PaginationItem>
              {Array.from({ length: totalPages }).slice(0, 5).map((_, i) => {
                const pageNum = i + 1;
                return (
                  <PaginationItem key={pageNum}>
                    <PaginationLink isActive={page === pageNum} onClick={() => setPage(pageNum)}>
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                );
              })}
              <PaginationItem>
                <PaginationNext onClick={() => page < totalPages && setPage(Math.min(totalPages, page + 1))} />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page:</span>
            <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
function TabsNav({ targets }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const headerOffset = 110;
    const rect = el.getBoundingClientRect();
    const scrollTop = window.scrollY + rect.top - headerOffset;
    window.scrollTo({ top: Math.max(scrollTop, 0), behavior: "smooth" });
  };
  return (
    <div className="sticky top-[52px] z-20 border-b border-border/40 bg-background/90 backdrop-blur">
      <div className="container mx-auto overflow-x-auto">
        <div className="flex gap-2 py-2">
          {targets.map((t) => (
            <Button key={t.id} variant="ghost" className="text-xs" onClick={() => scrollTo(t.id)}>{t.label}</Button>
          ))}
        </div>
      </div>
        </div>
    );
}
function UserDetailPage({ user, onBack, jumpTargetRef }) {
  const [u, setU] = useState(user);
  const [profileDetails, setProfileDetails] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState(null);
  const [apiSubTravellers, setApiSubTravellers] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);
  const [bookingHistory, setBookingHistory] = useState([]);
  const [bookingHistorySummary, setBookingHistorySummary] = useState({
    total_bookings: 0,
  });
  const [cancellationPerBookings, setCancellationPerBookings] = useState([]);
  const [bookingHistoryLoading, setBookingHistoryLoading] = useState(false);
  const [bookingHistoryError, setBookingHistoryError] = useState(null);
  const [supportTickets, setSupportTickets] = useState([]);
  const [supportTicketsLoading, setSupportTicketsLoading] = useState(false);
  const [supportTicketsError, setSupportTicketsError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState(null);
  const [hideDialogOpen, setHideDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [activePieIndex, setActivePieIndex] = useState(null);
  useEffect(() => setU(user), [user]);
  useEffect(() => {
    if (jumpTargetRef.current) {
      const id = jumpTargetRef.current;
      jumpTargetRef.current = null;
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  }, [jumpTargetRef]);
  useEffect(() => {
    setProfileDetails(null);
    setApiSubTravellers([]);
    setEmergencyContacts([]);
    setBookingHistory([]);
    setBookingHistorySummary({ total_bookings: 0 });
    setCancellationPerBookings([]);
    setSupportTickets([]);
    setReviews([]);
    setAnalyticsData(null);
    setProfileError(null);
    setBookingHistoryError(null);
    setSupportTicketsError(null);
    setReviewsError(null);
    setAnalyticsError(null);

    const rawId =
      user?.rawId !== undefined && user?.rawId !== null
        ? Number(user.rawId)
        : (() => {
            const match = String(user?.id || "").match(/\d+/g);
            if (!match) return null;
            const parsed = parseInt(match.join(""), 10);
            return Number.isNaN(parsed) ? null : parsed;
          })();

    if (!rawId) {
      setProfileLoading(false);
      setBookingHistoryLoading(false);
      return;
    }

    let ignore = false;

    setProfileLoading(true);
    apiAdmin
      .getUserProfileDetails(rawId)
      .then((response) => {
        if (ignore) return;
        if (response?.success) {
          setProfileDetails(response.data?.profile_details || null);
          setApiSubTravellers(response.data?.sub_travelers || []);
          setEmergencyContacts(response.data?.emergency_contacts || []);
        } else {
          setProfileError(
            response?.message || "Failed to fetch profile details",
          );
        }
      })
      .catch((error) => {
        if (ignore) return;
        setProfileError(error?.message || "Failed to fetch profile details");
      })
      .finally(() => {
        if (!ignore) {
          setProfileLoading(false);
        }
      });

    setBookingHistoryLoading(true);
    apiAdmin
      .getUserBookingHistory(rawId)
      .then((response) => {
        if (ignore) return;
        if (response?.success) {
          setBookingHistory(response.data || []);
          setBookingHistorySummary(response.summary || { total_bookings: 0 });
          setCancellationPerBookings(response.cancellation_per_bookings || []);
        } else {
          setBookingHistoryError(
            response?.message || "Failed to fetch booking history",
          );
        }
      })
      .catch((error) => {
        if (ignore) return;
        setBookingHistoryError(
          error?.message || "Failed to fetch booking history",
        );
      })
      .finally(() => {
        if (!ignore) {
          setBookingHistoryLoading(false);
        }
      });

    setSupportTicketsLoading(true);
    apiAdmin
      .getUserSupportTickets(rawId)
      .then((response) => {
        if (ignore) return;
        if (response?.success) {
          setSupportTickets(response.data || []);
        } else {
          setSupportTicketsError(
            response?.message || "Failed to fetch support tickets",
          );
        }
      })
      .catch((error) => {
        if (ignore) return;
        setSupportTicketsError(
          error?.message || "Failed to fetch support tickets",
        );
      })
      .finally(() => {
        if (!ignore) {
          setSupportTicketsLoading(false);
        }
      });

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true);
        setReviewsError(null);
        const response = await apiAdmin.getUserReviews(rawId);
        if (ignore) return;
        if (response?.success) {
          setReviews(response.data || []);
        } else {
          setReviewsError(
            response?.message || "Failed to fetch reviews",
          );
        }
      } catch (error) {
        if (ignore) return;
        console.error("Error fetching reviews:", error);
        setReviewsError(
          error?.message || "Failed to fetch reviews",
        );
      } finally {
        if (!ignore) {
          setReviewsLoading(false);
        }
      }
    };
    
    fetchReviews();

    // Fetch analytics data
    if (rawId) {
      const fetchAnalytics = async () => {
        try {
          setAnalyticsLoading(true);
          setAnalyticsError(null);
          const response = await apiAdmin.getUserAnalytics(rawId);
          if (ignore) return;
          if (response?.success) {
            setAnalyticsData(response.data || null);
          } else {
            setAnalyticsError(
              response?.message || "Failed to fetch analytics",
            );
          }
        } catch (error) {
          if (ignore) return;
          console.error("Error fetching analytics:", error);
          setAnalyticsError(
            error?.message || "Failed to fetch analytics",
          );
        } finally {
          if (!ignore) {
            setAnalyticsLoading(false);
          }
        }
      };
      
      fetchAnalytics();
    }

    return () => {
      ignore = true;
    };
  }, [user]);

  // Get rawId for API calls
  const getRawId = () => {
    if (user?.rawId !== undefined && user?.rawId !== null) {
      return Number(user.rawId);
    }
    // Fallback: extract from id string
    const match = String(user?.id || "").match(/\d+/g);
    if (!match) return null;
    const parsed = parseInt(match.join(""), 10);
    return Number.isNaN(parsed) ? null : parsed;
  };

  // Function to refresh reviews list
  const refreshReviews = async () => {
    const rawId = getRawId();
    if (!rawId) return;
    try {
      setReviewsLoading(true);
      setReviewsError(null);
      const response = await apiAdmin.getUserReviews(rawId);
      if (response?.success) {
        setReviews(response.data || []);
      } else {
        setReviewsError(
          response?.message || "Failed to fetch reviews",
        );
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
      setReviewsError(
        error?.message || "Failed to fetch reviews",
      );
    } finally {
      setReviewsLoading(false);
    }
  };

  // Handle hide/unhide review
  const handleToggleHide = async () => {
    const rawId = getRawId();
    if (!selectedReview || !rawId) return;
    try {
      setActionLoading(true);
      const response = await apiAdmin.toggleReviewHide(rawId, selectedReview.id);
      if (response?.success) {
        // Refresh reviews list
        await refreshReviews();
        setHideDialogOpen(false);
        setSelectedReview(null);
      } else {
        alert(response?.message || "Failed to toggle review hide status");
      }
    } catch (error) {
      console.error("Error toggling review hide:", error);
      alert(error?.message || "Failed to toggle review hide status");
    } finally {
      setActionLoading(false);
    }
  };

  // Handle delete review
  const handleDeleteReview = async () => {
    const rawId = getRawId();
    if (!selectedReview || !rawId) return;
    try {
      setActionLoading(true);
      const response = await apiAdmin.deleteReview(rawId, selectedReview.id);
      if (response?.success) {
        // Refresh reviews list
        await refreshReviews();
        setDeleteDialogOpen(false);
        setSelectedReview(null);
      } else {
        alert(response?.message || "Failed to delete review");
      }
    } catch (error) {
      console.error("Error deleting review:", error);
      alert(error?.message || "Failed to delete review");
    } finally {
      setActionLoading(false);
    }
  };

  const logoutDevice = (idx) => setU((prev) => ({ ...prev, devices: (prev.devices || []).map((d, i) => i === idx ? { ...d, active: false } : d) }));
  const logoutAll = () => setU((prev) => ({ ...prev, devices: (prev.devices || []).map((d) => ({ ...d, active: false })) }));
  const derivedTransactions = useMemo(() => {
    const tx = [];
    bookingHistory.forEach((item) => {
      const trekId = item.trek_details?.tbr_id || DASH;
      const trekName = item.trek_details?.trek_title || DASH;
      const bookingCode = `BK${String(item.booking_id).padStart(6, "0")}`;
      const date = item.booking_details?.booking_date || item.booking_details?.created_at || null;
      const totalPaid = item.booking_details?.total_paid;
      if (totalPaid != null) {
        tx.push({ id: `TXP-${bookingCode}`, trekId, trekName, amount: totalPaid, method: DASH, details: DASH, date, status: "Success" });
      }
      // Refund from cancellation
      const cancellationData = cancellationPerBookings.find((c) => c.booking_id === item.booking_id);
      if (cancellationData?.total_refundable_amount > 0) {
        tx.push({ id: `TXR-${bookingCode}`, trekId, trekName, amount: cancellationData.total_refundable_amount, method: DASH, details: DASH, date: cancellationData.cancellation_date || date, status: "Refunded" });
      }
      // Refund from dispute
      if (item.dispute_details?.favour_amount > 0) {
        tx.push({ id: `TXD-${bookingCode}`, trekId, trekName, amount: item.dispute_details.favour_amount, method: DASH, details: DASH, date: item.dispute_details.resolved_at || date, status: "Refunded (Dispute)" });
      }
    });
    return tx;
  }, [bookingHistory, cancellationPerBookings]);
  // Process analytics data from API
  const analytics = useMemo(() => {
    if (!analyticsData) {
      // Return empty/default values if no data
      return {
        totalBookings: 0,
        completed: 0,
        cancelled: 0,
        disputesActive: 0,
        disputesUserWon: 0,
        totalSpent: 0,
        refunded: 0,
        netSpent: 0,
        monthly: [],
        statusDistribution: [],
        dailySpend: [],
      };
    }

    // Convert API data to chart-friendly format
    const statusDistribution = [
      { name: "Completed", value: analyticsData.completed_bookings || 0, fill: "#16A34A" },
      { name: "Cancelled", value: analyticsData.cancelled_bookings || 0, fill: "#DC2626" },
      { name: "Active", value: Math.max(0, (analyticsData.total_bookings || 0) - (analyticsData.completed_bookings || 0) - (analyticsData.cancelled_bookings || 0)), fill: "#0EA5E9" },
      { name: "Dispute", value: analyticsData.disputes_active || 0, fill: "#F59E0B" },
    ];

    // Get monthly bookings data from API (already formatted)
    const monthly = analyticsData.monthly_bookings || [];

    // Process daily spend for line chart (last 30 days - current month only) with custom rounding
    const dailySpend = (analyticsData.daily_spend || []).map(item => ({
      ...item,
      amount: customRound(parseFloat(item.amount || 0))
    }));

    // Calculate values with proper number parsing and custom rounding
    const totalSpentRaw = analyticsData.total_bookings_amount ? parseFloat(analyticsData.total_bookings_amount) : 0;
    const refundedRaw = analyticsData.disputes_refund_count ? parseFloat(analyticsData.disputes_refund_count) : 0;
    const totalSpent = isNaN(totalSpentRaw) ? 0 : customRound(totalSpentRaw);
    const refunded = isNaN(refundedRaw) ? 0 : customRound(refundedRaw);
    const netSpent = customRound(totalSpent - refunded);

    return {
      totalBookings: customRound(parseInt(analyticsData.total_bookings || 0, 10)),
      completed: customRound(parseInt(analyticsData.completed_bookings || 0, 10)),
      cancelled: customRound(parseInt(analyticsData.cancelled_bookings || 0, 10)),
      disputesActive: customRound(parseInt(analyticsData.disputes_active || 0, 10)),
      disputesUserWon: customRound(parseInt(analyticsData.disputes_customer_favour_count || 0, 10)),
      totalSpent: totalSpent,
      refunded: refunded,
      netSpent: netSpent,
      monthly,
      statusDistribution,
      dailySpend,
    };
  }, [analyticsData]);
  const tabs = [
    { id: "profile", label: "Personal Details" },
    { id: "subtravellers", label: "Sub Travellers" },
    { id: "emergency", label: "Emergency Contacts" },
    { id: "referrals", label: "Referral Code & History" },
    { id: "bookings", label: "Bookings" },
    { id: "notifications", label: "Notifications" },
    { id: "devices", label: "Logins & Devices" },
    { id: "support-tickets", label: "Support Tickets" },
    { id: "reviews", label: "Reviews" },
    { id: "transactions", label: "Transactions" },
    { id: "payment-methods", label: "Payment Methods" },
    { id: "analytics", label: "Analytics" },
  ];
  const derivedSubs = useMemo(() => {
    const map = new Map();
    (u.bookings || []).forEach((b) => {
      (b.customers || []).forEach((c) => {
        const key = `${c.name}-${c.gender}`;
        if (!map.has(key)) map.set(key, { name: c.name, gender: c.gender, ages: [c.age], tbrs: new Set() });
        const rec = map.get(key);
        if (!rec) return;
        rec.ages.push(c.age);
        rec.tbrs.add(b.tbrId);
      });
    });
    return Array.from(map.values()).map((r, idx) => ({
      sl: idx + 1,
      name: r.name,
      age: Math.min(...r.ages),
      gender: r.gender,
      linked: Array.from(r.tbrs).join(", "),
    }));
  }, [u.bookings]);
  const emergencyContactsRows = useMemo(() => {
    return emergencyContacts.map((contact, index) => ({
      sl: contact.id ?? index + 1,
      name: contact.name,
      contactNumber: contact.contact_number,
      updatedAt: contact.updated_at ? fmtTs(contact.updated_at) : DASH,
      status: contact.status || DASH,
    }));
  }, [emergencyContacts]);
  const subTravellersRows = useMemo(() => {
    if (apiSubTravellers.length) {
      return apiSubTravellers.map((traveler, index) => ({
        sl: traveler.sl_no ?? traveler.sl ?? index + 1,
        name: traveler.name,
        age: traveler.age,
        gender: traveler.gender,
        linked: Array.isArray(traveler.linked_tbr_ids)
          ? traveler.linked_tbr_ids.join(", ")
          : traveler.linked || DASH,
      }));
    }
    return derivedSubs;
  }, [apiSubTravellers, derivedSubs]);
  const profileSource = useMemo(() => {
    if (profileDetails) {
      return {
        fullName: profileDetails.full_name ?? u.name,
        age:
          profileDetails.age ??
          (u.profile?.dob
            ? Math.max(
                0,
                Math.floor(
                  (Date.now() - new Date(u.profile.dob).getTime()) /
                    (365.25 * 24 * 3600 * 1000),
                ),
              )
            : u.profile?.age ?? null),
        dateOfBirth: profileDetails.date_of_birth ?? u.profile?.dob,
        gender: profileDetails.gender ?? u.profile?.gender,
        phoneNumber: profileDetails.phone_number ?? u.phone,
        email: profileDetails.email ?? u.email,
        lastEmail: profileDetails.last_email ?? u.profile?.previousEmails?.[0]?.email,
        state: profileDetails.state ?? u.profile?.state,
        referredBy:
          profileDetails.referred_by ??
          (u.referredBy
            ? `${u.referredBy.code} • ${u.referredBy.userId}`
            : null),
      };
    }
    return {
      fullName: u.name,
      age: u.profile?.dob
        ? Math.max(
            0,
            Math.floor(
              (Date.now() - new Date(u.profile.dob).getTime()) /
                (365.25 * 24 * 3600 * 1000),
            ),
          )
        : u.profile?.age ?? null,
      dateOfBirth: u.profile?.dob,
      gender: u.profile?.gender,
      phoneNumber: u.phone,
      email: u.email,
      lastEmail: u.profile?.previousEmails?.[0]?.email,
      state: u.profile?.state,
      referredBy: u.referredBy
        ? `${u.referredBy.code} • ${u.referredBy.userId}`
        : null,
    };
  }, [profileDetails, u]);
  return (
    <div>
      <div className="sticky top-0 z-50 border-b border-border/40 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" aria-label="Back" onClick={onBack} className="hover:bg-indigo-50 text-indigo-700">
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            <div>
              <div className="text-lg font-bold">{u.id}</div>
              <div className="text-[11px] text-muted-foreground">Joined {fmtTs(u.joinedAt)}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={cn("border", statusBadge(u.status))}>{u.status}</Badge>
          </div>
        </div>
      </div>

      <TabsNav targets={tabs} />

      <div className="space-y-5 px-4 py-5">
        <Section id="profile" title="Profile Details">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <Field label="Full Name" value={profileSource.fullName || DASH} />
            <Field
              label="Age"
              value={
                profileSource.age !== null && profileSource.age !== undefined
                  ? String(profileSource.age)
                  : DASH
              }
            />
            <Field
              label="Date of Birth"
              value={
                profileSource.dateOfBirth
                  ? fmtDate(profileSource.dateOfBirth)
                  : DASH
              }
            />
            <Field
              label="Gender"
              value={
                profileSource.gender
                  ? profileSource.gender.charAt(0).toUpperCase() +
                    profileSource.gender.slice(1)
                  : DASH
              }
            />
            <Field label="Contact Number" value={maskPhone(profileSource.phoneNumber)} />
            <div className="col-span-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Email:</span>
                <span className="text-primary">
                  {maskEmail(profileSource.email)}
                </span>
                {profileSource.email && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                    Primary
                  </span>
                )}
              </div>
              {profileSource.lastEmail ? (
                <div className="mt-1 text-xs text-muted-foreground">
                  Old Email: {profileSource.lastEmail}
                </div>
              ) : null}
            </div>
            <Field
              label="State of Residency"
              value={profileSource.state || DASH}
            />
            <div className="col-span-2">
              <div className="text-[11px] text-slate-600">Referred By</div>
              <div className="text-sm">
                {profileSource.referredBy || DASH}
              </div>
            </div>
          </div>
        </Section>
        <Section id="subtravellers" title="Sub-Travellers History">
          {profileLoading ? (
            <div className="text-sm text-muted-foreground">
              Loading sub-travellers…
            </div>
          ) : profileError ? (
            <div className="text-sm text-rose-500">{profileError}</div>
          ) : subTravellersRows.length ? (
            <TableSimple headers={["SL No", "Name", "Age", "Gender", "Linked TBR IDs"]}>
              {subTravellersRows.map((t) => (
                <tr key={`${t.sl}-${t.name}`} className="border-b">
                  <Td>{t.sl}</Td>
                  <Td>{t.name}</Td>
                  <Td>{t.age}</Td>
                  <Td>{t.gender}</Td>
                  <Td>{t.linked || DASH}</Td>
                </tr>
              ))}
            </TableSimple>
          ) : (<div className="text-sm text-muted-foreground">No sub-travellers found</div>)}
        </Section>
        <Section id="emergency" title="Emergency Contacts">
          {profileLoading ? (
            <div className="text-sm text-muted-foreground">
              Loading emergency contacts…
            </div>
          ) : profileError && !emergencyContactsRows.length ? (
            <div className="text-sm text-rose-500">{profileError}</div>
          ) : emergencyContactsRows.length ? (
            <TableSimple headers={["SL No", "Name", "Contact Number", "Date & Time Updated", "Status"]}>
              {emergencyContactsRows.map((c) => (
                <tr key={c.sl} className="border-b">
                  <Td>{c.sl}</Td>
                  <Td>{c.name || DASH}</Td>
                  <Td>{maskPhone(c.contactNumber)}</Td>
                  <Td>{c.updatedAt}</Td>
                  <Td>
                    <Badge className={cn("border", c.status === "Primary"
                      ? "bg-blue-500/10 text-blue-700 border-blue-200"
                      : c.status === "Secondary"
                      ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-700 border-slate-200")}>
                      {c.status}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </TableSimple>
          ) : (
            <div className="text-sm text-muted-foreground">
              No emergency contacts found
            </div>
          )}
        </Section>
        <Section id="referrals" title="Referral Code & History">
          {(() => {
            const total = (u.referrals || []).length; const rewardedCount = (u.referrals || []).filter((r) => r.firstBookingDone).length; const pendingCount = total - rewardedCount; const totalRewardAmount = customRound((u.referrals || []).reduce((acc, r) => acc + (r.rewardAmount || 0), 0)); const totalUsed = customRound((u.referrals || []).reduce((acc, r) => acc + (r.usedAmount || 0), 0));
            return (<div className="rounded-md border p-3 text-sm"><div className="flex flex-wrap items-center gap-6"><div><div className="text-xs text-muted-foreground">Referral Code</div><div className="text-lg font-semibold">TRVL-RM23</div></div><div className="grid grid-cols-3 gap-6 text-sm md:grid-cols-5"><div>Total referred: {total}</div><div>Rewarded: {rewardedCount}</div><div>Pending: {pendingCount}</div><div>Amount Rewarded: ₹{totalRewardAmount.toLocaleString()}</div><div>Amount Used: ₹{totalUsed.toLocaleString()}</div></div></div></div>);
          })()}
          <TableSimple headers={["User ID", "Phone No", "Used Date", "First Booking Details", "Reward Amount"]}>
            {(u.referrals || []).map((r) => (
              <tr key={r.userId} className={cn("border-b")}>
                <Td>{r.userId}</Td>
                <Td>{maskPhone(r.phone)}</Td>
                <Td>{fmtDate(r.usedDate)}</Td>
                <Td>{r.firstBookingDone && r.firstBooking ? `${r.firstBooking.tbrId} • ${fmtTs(r.firstBooking.date)} • ${r.firstBooking.bookingId}` : DASH}</Td>
                <Td>{r.firstBookingDone ? `₹${customRound(parseFloat(r.rewardAmount || 0)).toLocaleString()}` : DASH}</Td>
              </tr>
            ))}
          </TableSimple>
        </Section>
        <Section id="bookings" title="Bookings History">
          {bookingHistoryLoading && (
            <div className="mb-3 text-sm text-muted-foreground">
              Loading booking history…
            </div>
          )}
          {bookingHistoryError && !bookingHistoryLoading && (
            <div className="mb-3 text-sm text-rose-500">
              {bookingHistoryError}
            </div>
          )}
          {!bookingHistoryLoading && !bookingHistoryError && bookingHistory.length ? (
            <div className="overflow-auto">
              <table className="min-w-[1350px] w-full text-sm">
                <thead className="bg-muted/30">
                  <tr>
                    <Th>Vendor</Th>
                    <Th>Trek</Th>
                    <Th>Booking</Th>
                    <Th>Slots</Th>
                    <Th>Departure / Arrival</Th>
                    <Th>Duration</Th>
                    <Th>Base Fare</Th>
                    <Th>Total Paid</Th>
                    <Th>Trek Status</Th>
                    <Th>Cancelled By</Th>
                    <Th>Dispute Details</Th>
                    <Th>Dispute Status</Th>
                    <Th>Refund</Th>
                  </tr>
                </thead>
                <tbody>
                  {bookingHistory.map((item) => {
                    const vendorIdDisplay =
                      item.vendor_details?.vendor_id !== undefined &&
                      item.vendor_details?.vendor_id !== null
                        ? `VEND${String(item.vendor_details.vendor_id).padStart(4, "0")}`
                        : null;
                    const vendorName = item.vendor_details?.vendor_name || DASH;
                    const departure = item.trek_stages?.departure
                      ? fmtTs(item.trek_stages.departure)
                      : DASH;
                    const arrival = item.trek_stages?.arrival
                      ? fmtTs(item.trek_stages.arrival)
                      : DASH;
                    const durationFormatted =
                      item.trek_stages?.duration || DASH;
                    const baseFare =
                      item.trek_stages?.base_total !== null &&
                      item.trek_stages?.base_total !== undefined
                        ? `₹${customRound(parseFloat(item.trek_stages.base_total)).toLocaleString()}`
                        : DASH;
                    const totalPaid =
                      item.booking_details?.total_paid !== null &&
                      item.booking_details?.total_paid !== undefined
                        ? `₹${customRound(parseFloat(item.booking_details.total_paid)).toLocaleString()}`
                        : DASH;
                    const bookingCode = `BK${String(item.booking_id).padStart(6, "0")}`;
                    const bookingCreated = item.booking_details?.booking_date
                      ? fmtTs(item.booking_details.booking_date)
                      : item.booking_details?.created_at
                        ? fmtTs(item.booking_details.created_at)
                        : null;
                    const disputeDetail = item.dispute_details?.created_at
                      ? fmtTs(item.dispute_details.created_at)
                      : DASH;
                    const disputeRawStatus =
                      item.dispute_details?.favoured_status ||
                      item.dispute_details?.status ||
                      null;
                    const disputeStatus = disputeRawStatus
                      ? `${item.dispute_details?.status || ""}${
                          item.dispute_details?.favoured_status
                            ? ` (${item.dispute_details.favoured_status})`
                            : ""
                        }`
                      : DASH;
                    const disputeStatusBadge = (() => {
                      const favoured = (item.dispute_details?.favoured_status || "").toLowerCase();
                      if (!favoured) return "bg-slate-100 text-slate-700 border-slate-200";
                      if (favoured.includes("customer")) {
                        return "bg-emerald-100 text-emerald-700 border-emerald-200";
                      }
                      if (favoured.includes("vendor")) {
                        return "bg-rose-100 text-rose-700 border-rose-200";
                      }
                      return "bg-slate-100 text-slate-700 border-slate-200";
                    })();
                    // Check if booking is cancelled and has cancellation data
                    const isCancelled = item.trek_details?.status === "cancelled";
                    const cancellationData = cancellationPerBookings.find(
                      (canc) => canc.booking_id === item.booking_id
                    );
                    const refundAmount = (() => {
                      // Priority 1: If cancelled, check cancellation_per_bookings for total_refundable_amount
                      if (isCancelled && cancellationData?.total_refundable_amount) {
                        const refundAmt = Number(cancellationData.total_refundable_amount);
                        if (refundAmt > 0) {
                          // Get date from cancellation (use cancellation_date which has the best date)
                          const cancellationDate = cancellationData.cancellation_date || cancellationData.updated_at || cancellationData.created_at || cancellationData.updatedAt || cancellationData.createdAt;
                          const dateStr = cancellationDate ? fmtTs(cancellationDate) : "";
                          return {
                            amount: `₹${customRound(refundAmt).toLocaleString()}`,
                            date: dateStr,
                          };
                        }
                      }
                      // Priority 2: Check dispute_details for favour_amount (disputes)
                      if (
                        item.dispute_details?.favour_amount &&
                        Number(item.dispute_details.favour_amount) > 0
                      ) {
                        const disputeAmt = Number(item.dispute_details.favour_amount);
                        // Get resolved_at date from dispute_details
                        const resolvedDate = item.dispute_details?.resolved_at;
                        const dateStr = resolvedDate ? fmtTs(resolvedDate) : "";
                        return {
                          amount: `₹${customRound(disputeAmt).toLocaleString()}`,
                          date: dateStr,
                        };
                      }
                      return null;
                    })();
                    const statusClass =
                      item.trek_details?.status === "cancelled"
                        ? "bg-rose-50/60"
                        : undefined;

                    return (
                      <tr
                        key={item.booking_id}
                        className={cn("border-b", statusClass)}
                      >
                        <Td className="whitespace-normal">
                          <div className="flex flex-col leading-snug">
                            <span className="font-medium text-slate-700">
                              {vendorName}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {vendorIdDisplay || DASH}
                            </span>
                          </div>
                        </Td>
                        <Td className="whitespace-normal">
                          <div className="flex flex-col leading-snug">
                            <span>{item.trek_details?.trek_title || DASH}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {item.trek_details?.tbr_id || DASH}
                            </span>
                          </div>
                        </Td>
                        <Td className="whitespace-normal">
                          <div className="flex flex-col leading-snug">
                            <span>{bookingCode}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {bookingCreated || DASH}
                            </span>
                          </div>
                        </Td>
                        <Td className="tabular-nums">
                          {item.booking_details?.booked_slots ?? DASH}
                        </Td>
                        <Td className="whitespace-normal">
                          <div className="flex flex-col leading-snug">
                            <span className="font-medium text-foreground">
                              {departure}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {arrival}
                            </span>
                          </div>
                        </Td>
                    <Td>{durationFormatted}</Td>
                        <Td>{baseFare}</Td>
                        <Td>{totalPaid}</Td>
                        <Td>
                          <Badge
                            className={cn(
                              "border",
                              item.trek_details?.status === "confirmed"
                                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                : item.trek_details?.status === "completed"
                                ? "bg-emerald-100 text-emerald-700 border-emerald-200"
                                : item.trek_details?.status === "cancelled"
                                ? "bg-rose-100 text-rose-700 border-rose-200"
                                : "bg-slate-100 text-slate-700 border-slate-200",
                            )}
                          >
                            {item.trek_details?.status || DASH}
                          </Badge>
                        </Td>
                        <Td>
                          <span className="font-medium text-slate-600">
                            {item.booking_details?.cancelled_by || DASH}
                          </span>
                        </Td>
                        <Td>{disputeDetail}</Td>
                        <Td>
                          {disputeRawStatus ? (
                            <Badge className={cn("border", disputeStatusBadge)}>
                              {item.dispute_details?.status || DASH}
                              {item.dispute_details?.favoured_status
                                ? ` (${item.dispute_details.favoured_status})`
                                : ""}
                            </Badge>
                          ) : (
                            DASH
                          )}
                        </Td>
                        <Td>
                          {refundAmount ? (
                            <div className="flex flex-col leading-snug">
                              <span className="font-semibold text-slate-900">
                                {refundAmount.amount}
                              </span>
                              {refundAmount.date && (
                                <span className="text-[11px] text-gray-500">
                                  {refundAmount.date}
                                </span>
                              )}
                            </div>
                          ) : (
                            DASH
                          )}
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : !bookingHistoryLoading && !bookingHistoryError ? (
            <div className="text-sm text-muted-foreground">
              No bookings found.
            </div>
          ) : null}
        </Section>
        <Section id="notifications" title="Notifications Log">
          <div className="overflow-auto">
            <table className="min-w-[1150px] w-full text-sm">
              <thead className="bg-muted/30"><tr>
                <Th>Time</Th><Th>Type</Th><Th>Category</Th><Th>Message</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {(u.notifications || []).map((n, i) => (
                  <tr key={n.time} className="border-b">
                    <Td>{fmtTs(n.time)}</Td>
                    <Td>{n.type}</Td>
                    <Td>{n.category}</Td>
                    <Td>{n.message}</Td>
                    <Td><Badge className={cn("border", txBadge(n.status))}>{n.status}</Badge></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section id="devices" title="Logins & Devices Info">
          <div className="overflow-auto">
            <table className="min-w-[1150px] w-full text-sm">
              <thead className="bg-muted/30"><tr>
                <Th>Device</Th><Th>Platform</Th><Th>Browser</Th><Th>IP Address</Th><Th>Location</Th><Th>Login At</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {(u.devices || []).map((d, i) => (
                  <tr key={d.device} className="border-b">
                    <Td>{d.device}</Td>
                    <Td>{d.platform}</Td>
                    <Td>{d.osBrowser}</Td>
                    <Td>{d.ip}</Td>
                    <Td>{d.location}</Td>
                    <Td>{fmtTs(d.loginAt)}</Td>
                    <Td><Badge className={cn("border", d.active ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-rose-100 text-rose-700 border-rose-200")}>{d.active ? "Active" : "Inactive"}</Badge></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section id="support-tickets" title="Support Tickets">
          {supportTicketsLoading && (
            <div className="mb-3 text-sm text-muted-foreground">
              Loading support tickets…
            </div>
          )}
          {supportTicketsError && !supportTicketsLoading && (
            <div className="mb-3 text-sm text-rose-500">
              {supportTicketsError}
            </div>
          )}
          {!supportTicketsLoading && !supportTicketsError && supportTickets.length ? (
            <div className="overflow-auto">
              <table className="min-w-[1400px] w-full text-sm">
                <thead className="bg-muted/30"><tr>
                  <Th>Ticket ID</Th><Th>Booking ID</Th><Th>TBR ID</Th><Th>Category</Th><Th>Subject</Th><Th>Status</Th><Th>Assigned Agent</Th><Th>Date Created</Th><Th>Last Update</Th><Th>SLA</Th>
                  {/* <Th>View</Th> */}
                </tr></thead>
                <tbody>
                  {supportTickets.map((t) => {
                    const slaCurrent = t.sla_current_hours || 0;
                    const slaTarget = t.sla_target_hours || 72;
                    // Calculate progress: show 100% if current >= target (fully filled green bar)
                    const slaProgress = slaTarget > 0 
                      ? Math.min(100, (slaCurrent / slaTarget) * 100) 
                      : 0;
                    
                    return (
                      <tr key={t.ticket_id} className="border-b">
                        <Td>{t.ticket_id_formatted || `TKT${String(t.ticket_id).padStart(6, "0")}`}</Td>
                        <Td>{t.booking_id_formatted || `BK${String(t.booking_id || "").padStart(7, "0")}`}</Td>
                        <Td>{t.tbr_id || DASH}</Td>
                        <Td>{t.category || DASH}</Td>
                        <Td className="max-w-[200px] truncate">{t.subject || DASH}</Td>
                        <Td>
                          <Badge className={cn("border", 
                            (t.status || "").toLowerCase() === "resolved" 
                              ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
                              : (t.status || "").toLowerCase() === "open"
                              ? "bg-rose-100 text-rose-700 border-rose-200"
                              : "bg-slate-100 text-slate-700 border-slate-200"
                          )}>
                            {t.status ? (t.status === "resolved" ? "Resolved" : t.status === "open" ? "Open" : t.status.charAt(0).toUpperCase() + t.status.slice(1)) : DASH}
                          </Badge>
                        </Td>
                        <Td>{t.assigned_agent || "Unassigned"}</Td>
                        <Td>{fmtTs(t.date_created)}</Td>
                        <Td>{fmtTs(t.last_update)}</Td>
                        <Td>
                          <div className="space-y-1.5 min-w-[120px]">
                            <Progress 
                              value={slaProgress} 
                              className="h-3 [&>div]:bg-green-600"
                            />
                            <div className="text-xs text-muted-foreground text-right whitespace-nowrap">
                              {slaCurrent}h / {slaTarget}h
                            </div>
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : !supportTicketsLoading && !supportTicketsError ? (
            <div className="text-sm text-muted-foreground">
              No support tickets found.
            </div>
          ) : null}
        </Section>
        <Section id="reviews" title="Reviews & Feedback">
          {reviewsLoading && (
            <div className="mb-3 text-sm text-muted-foreground">
              Loading reviews…
            </div>
          )}
          {reviewsError && !reviewsLoading && (
            <div className="mb-3 text-sm text-rose-500">
              {reviewsError}
            </div>
          )}
          {!reviewsLoading && !reviewsError && reviews.length ? (
            <div className="overflow-auto">
              <table className="min-w-[1200px] w-full text-sm">
                <thead className="bg-muted/30"><tr>
                  <Th>Review ID</Th><Th>Booking ID</Th><Th>TBR ID</Th><Th>Trek Name</Th><Th>Rating</Th><Th>Review Comment</Th><Th>Date</Th><Th>Actions</Th>
                </tr></thead>
                <tbody>
                  {reviews.map((r) => {
                    const ratingValue = r.rating_value || 0;
                    const isHidden = r.is_hide !== undefined ? r.is_hide : false;
                    
                    return (
                      <tr key={r.id} className="border-b">
                        <Td>{r.review_id || `R${String(r.id).padStart(6, "0")}`}</Td>
                        <Td>{r.booking_id_formatted || (r.booking_id ? `BK${String(r.booking_id).padStart(7, "0")}` : DASH)}</Td>
                        <Td>{r.tbr_id || DASH}</Td>
                        <Td>{r.trek_title || DASH}</Td>
                        <Td>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => {
                              const starIndex = i;
                              const fullStars = Math.floor(ratingValue);
                              const hasHalfStar = ratingValue % 1 >= 0.5 && ratingValue % 1 < 1;
                              const isFull = starIndex < fullStars;
                              const isHalf = starIndex === fullStars && hasHalfStar;
                              
                              return (
                                <div key={i} className="relative inline-block h-4 w-4">
                                  {/* Empty star background (always shown) */}
                                  <Star className="h-4 w-4 absolute inset-0 fill-none text-gray-300" />
                                  {/* Full filled star */}
                                  {isFull && (
                                    <Star className="h-4 w-4 absolute inset-0 fill-yellow-400 text-yellow-400" />
                                  )}
                                  {/* Half filled star - show left half only */}
                                  {isHalf && (
                                    <div 
                                      className="absolute inset-0" 
                                      style={{ 
                                        clipPath: 'inset(0 50% 0 0)',
                                        WebkitClipPath: 'inset(0 50% 0 0)'
                                      }}
                                    >
                                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                            <span className="ml-1 text-xs text-muted-foreground">
                              {ratingValue}/5
                            </span>
                          </div>
                        </Td>
                        <Td className="max-w-[200px] truncate">{r.content || DASH}</Td>
                        <Td>{fmtTs(r.date)}</Td>
                        <Td>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedReview(r);
                                setHideDialogOpen(true);
                              }}
                              className="bg-gray-100 text-gray-700 hover:bg-gray-200 border-gray-300"
                            >
                              {isHidden ? "Unhide" : "Hide"}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setSelectedReview(r);
                                setDeleteDialogOpen(true);
                              }}
                              className="bg-red-600 text-white hover:bg-red-700 border-red-600"
                            >
                              Delete
                            </Button>
                          </div>
                        </Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : !reviewsLoading && !reviewsError ? (
            <div className="text-sm text-muted-foreground">
              No reviews found.
            </div>
          ) : null}
        </Section>
        
        {/* Hide/Unhide Confirmation Dialog */}
        <AlertDialog open={hideDialogOpen} onOpenChange={(open) => {
          if (!open) {
            setHideDialogOpen(false);
            setSelectedReview(null);
          }
        }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {selectedReview && (selectedReview.is_hide ? "Unhide Review?" : "Hide Review?")}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {selectedReview && (
                  <>
                    Are you sure you want to {selectedReview.is_hide ? "unhide" : "hide"} this review? 
                    {selectedReview.is_hide ? " It will be visible to users." : " It will be hidden from users."}
                  </>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleToggleHide}
                disabled={actionLoading}
              >
                {actionLoading ? "Processing..." : (selectedReview?.is_hide ? "Unhide" : "Hide")}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={(open) => {
          if (!open) {
            setDeleteDialogOpen(false);
            setSelectedReview(null);
          }
        }}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Review?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this review? This action cannot be undone and the review will be permanently removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={actionLoading}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteReview}
                disabled={actionLoading}
                className="bg-red-600 hover:bg-red-700"
              >
                {actionLoading ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Section id="transactions" title="Transaction History (linked to bookings)">
          <div className="overflow-auto">
            <table className="min-w-[1150px] w-full text-sm">
              <thead className="bg-muted/30"><tr>
                <Th>Transaction ID</Th><Th>Trek</Th><Th>Amount</Th><Th>Method</Th><Th>Details</Th><Th>Date</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {(u.transactions || []).map((t) => (
                  <tr key={t.id} className="border-b">
                    <Td>{t.id}</Td>
                    <Td>{t.trekName}</Td>
                    <Td>₹{customRound(parseFloat(t.amount || 0)).toLocaleString()}</Td>
                    <Td>{t.method}</Td>
                    <Td>{t.details}</Td>
                    <Td>{fmtDate(t.date)}</Td>
                    <Td><Badge className={cn("border", txBadge(t.status))}>{t.status}</Badge></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section id="payment-methods" title="Payment Methods">
          <div className="overflow-auto">
            <table className="min-w-[1150px] w-full text-sm">
              <thead className="bg-muted/30"><tr>
                <Th>Type</Th><Th>Details</Th><Th>Added On</Th><Th>Last Used</Th><Th>Status</Th>
              </tr></thead>
              <tbody>
                {(u.paymentMethods || []).map((pm) => (
                  <tr key={pm.type} className="border-b">
                    <Td>{pm.type}</Td>
                    <Td>{maskPayment(pm.details)}</Td>
                    <Td>{fmtDate(pm.addedOn)}</Td>
                    <Td>{fmtDate(pm.lastUsed)}</Td>
                    <Td><Badge className={cn("border", pm.status === "Active" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200")}>{pm.status}</Badge></Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
        <Section id="analytics" title="Analytics / Overview">
          {analyticsLoading && (
            <div className="mb-3 text-sm text-muted-foreground">
              Loading analytics…
            </div>
          )}
          {analyticsError && !analyticsLoading && (
            <div className="mb-3 text-sm text-rose-500">
              {analyticsError}
            </div>
          )}
          {!analyticsLoading && !analyticsError && analyticsData ? (
            <>
              {/* Key Metrics Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <OverviewCard label="Total Bookings" value={analytics.totalBookings} className="from-indigo-50 to-teal-50" />
                <OverviewCard label="Completed" value={analytics.completed} className="from-emerald-50 to-emerald-100" />
                <OverviewCard label="Cancelled" value={analytics.cancelled} className="from-rose-50 to-rose-100" />
                <OverviewCard label="Disputes (Active)" value={analytics.disputesActive} className="from-amber-50 to-amber-100" />
                <OverviewCard label="Disputes (User Won)" value={analytics.disputesUserWon} className="from-sky-50 to-sky-100" />
                <OverviewCard label="Total Spent" value={`₹${(analytics.totalSpent ?? 0).toLocaleString('en-IN')}`} className="from-blue-50 to-blue-100" />
                <OverviewCard label="Refunded" value={`₹${(analytics.refunded ?? 0).toLocaleString('en-IN')}`} className="from-purple-50 to-purple-100" />
                <OverviewCard label="Net Spent" value={`₹${(analytics.netSpent ?? 0).toLocaleString('en-IN')}`} className="from-green-50 to-green-100" />
              </div>
              
              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="rounded-md border p-3">
                  <h4 className="text-lg font-semibold mb-2">Status Distribution</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart
                      onMouseLeave={() => setActivePieIndex(null)}
                    >
                      <Pie 
                        data={analytics.statusDistribution.filter(item => item.value > 0)} 
                        dataKey="value" 
                        cx="50%" 
                        cy="50%" 
                        outerRadius={80}
                        paddingAngle={0}
                        activeIndex={activePieIndex}
                        activeShape={{
                          outerRadius: 90,
                          filter: 'drop-shadow(0 0 8px rgba(0,0,0,0.3))'
                        }}
                        onMouseEnter={(_, index) => {
                          setActivePieIndex(index);
                        }}
                        onMouseLeave={() => {
                          setActivePieIndex(null);
                        }}
                      >
                        {analytics.statusDistribution.filter(item => item.value > 0).map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.fill}
                            stroke="none"
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            const total = analytics.statusDistribution.reduce((sum, item) => sum + item.value, 0);
                            const percentage = total > 0 ? ((data.value / total) * 100).toFixed(0) : 0;
                            return (
                              <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-lg">
                                <div className="font-semibold text-sm">{data.name}</div>
                                <div className="text-xs text-gray-600">Count: {customRound(data.value)}</div>
                                <div className="text-xs text-gray-600">Percentage: {percentage}%</div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="rounded-md border p-3">
                  <h4 className="text-lg font-semibold mb-2">Bookings per month</h4>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={analytics.monthly}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#8884d8" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {analytics.dailySpend && analytics.dailySpend.length > 0 && (
                  <div className="rounded-md border p-3 md:col-span-2">
                    <h4 className="text-lg font-semibold mb-2">Daily spend (last 30 days)</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={analytics.dailySpend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tick={(props) => {
                            const { x, y, payload } = props;
                            const date = new Date(payload.value);
                            const currentDate = new Date();
                            const isCurrentDate = 
                              date.getDate() === currentDate.getDate() &&
                              date.getMonth() === currentDate.getMonth() &&
                              date.getFullYear() === currentDate.getFullYear();
                            
                            return (
                              <g transform={`translate(${x},${y})`}>
                                <text
                                  x={0}
                                  y={0}
                                  dy={16}
                                  textAnchor="end"
                                  fill={isCurrentDate ? "#ef4444" : "#666"}
                                  fontSize={12}
                                  transform="rotate(-45)"
                                >
                                  {date.getDate()}
                                </text>
                              </g>
                            );
                          }}
                          interval="preserveStartEnd"
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <ReferenceLine
                          x={analytics.dailySpend[analytics.dailySpend.length - 1]?.date}
                          stroke="#ef4444"
                          strokeDasharray="3 3"
                          strokeWidth={2}
                        />
                        <YAxis 
                          tickFormatter={(value) => {
                            if (value >= 100000) {
                              return `${(value / 100000).toFixed(1)}L`;
                            } else if (value >= 1000) {
                              return `${(value / 1000).toFixed(0)}K`;
                            }
                            return value.toString();
                          }}
                        />
                        <Tooltip 
                          labelFormatter={(value) => {
                            const date = new Date(value);
                            return format(date, "dd MMM yyyy");
                          }}
                          formatter={(value) => [`₹${customRound(parseFloat(value || 0)).toLocaleString()}`, "Amount"]}
                        />
                        <Line type="monotone" dataKey="amount" stroke="#16A34A" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </>
          ) : !analyticsLoading && !analyticsError ? (
            <div className="text-sm text-muted-foreground">
              No analytics data available.
            </div>
          ) : null}
        </Section>
      </div>
    </div>
  );
}

function ConfirmButton({ label, icon, confirmText, onConfirm, variant = "default" }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button aria-label={label} variant={variant}>
          {icon} {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm</AlertDialogTitle>
          <AlertDialogDescription>{confirmText}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Confirm</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const Section = ({ id, title, children }) => (
  <section id={id} className="rounded-lg border bg-white shadow-sm">
    <div className="flex items-center justify-between border-b bg-gradient-to-r from-indigo-50 to-teal-50 px-4 py-2.5">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
    </div>
    <div className="p-3">{children}</div>
  </section>
);

const TableSimple = ({ headers, children }) => (
  <div className="overflow-auto">
    <table className="w-full text-sm">
      <thead className="bg-muted/30">
        <tr>{headers.map((h) => <Th key={h}>{h}</Th>)}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

const OverviewCard = ({ label, value, className }) => {
  // Handle both number and string values (for currency strings like "₹928,623.28")
  const displayValue = typeof value === 'string' ? value : Number(value || 0).toLocaleString();
  return (
    <div className={cn("rounded-lg border p-3 shadow-sm text-slate-900", className && `bg-gradient-to-br ${className}`)}>
      <div className="text-[11px] text-slate-600">{label}</div>
      <div className="mt-0.5 text-lg font-semibold">{displayValue}</div>
    </div>
  );
};

const Th = ({ children, className }) => (
  <th className={cn("px-3 py-2 text-left text-[11px] font-medium text-slate-600 whitespace-nowrap", className)}>
    {children}
  </th>
);

const Td = ({ children, className }) => (
  <td className={cn("px-3 py-2 align-middle whitespace-nowrap", className)}>{children}</td>
);

const Field = ({ label, value }) => (
  <div>
    <div className="text-[11px] text-slate-600">{label}</div>
    <div className="text-sm">{value}</div>
  </div>
);

const Stat = ({ label, value }) => (
  <div className="rounded-md border bg-white p-3">
    <div className="text-[11px] text-slate-600">{label}</div>
    <div className="text-lg font-semibold">{value}</div>
  </div>
);

export default AdminUsers;