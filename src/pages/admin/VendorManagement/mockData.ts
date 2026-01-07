import apiVendor, { apiV1 } from "../../../lib/api";
import type { Vendor, VendorStatus, TrekStatus, PremiumTier, Trek, SupportTicket, Coupon, ReviewSummary, AuditLog, Dispute,  WithdrawalRequest, Notification} from "../../../Type/vendorManagementTypes";
import { generateCancellationsForVendor } from "./cancellationData";

/* ---------------- TREKS ---------------- */

const generateTreks = (
  count: number,
  baseTbr: string,
  price: number
): Trek[] => {
  const treks: Trek[] = [];
  const now = new Date();

  const services = [
    "Valley of Flowers",
    "Hampta Pass Special",
    "Beas Kund Weekend",
    "Rohtang Ridge Trek",
    "Spiti Valley Explorer",
    "Kedarkantha Winter",
    "Brahmatal Expedition",
    "Sandakphu Ridge",
    "Chopta Tungnath"
  ];

  const sources = [
    "Delhi",
    "Chandigarh",
    "Manali",
    "Mumbai",
    "Bangalore",
    "Kolkata",
    "Dehradun"
  ];

  const destinations = [
    "Inca Trail",
    "Everest Base Camp",
    "Annapurna Circuit",
    "Kilimanjaro via Machame",
    "Beas Kund",
    "Hampta Pass",
    "Valley of Flowers",
    "Kedarkantha"
  ];

  const durations = ["5D/4N", "3D/2N", "7D/6N", "4D/3N", "12D/11N"];

  for (let i = 1; i <= count; i++) {
    let status: TrekStatus;
    let departureDate: Date;

    const rand = Math.random();

    if (rand < 0.4) {
      status = <TrekStatus>"Completed";
      departureDate = new Date(now.getTime() - i * 2 * 86400000);
    } else if (rand < 0.5) {
      status = <TrekStatus>"Ongoing";
      departureDate = new Date(now.getTime() - 12 * 60 * 60 * 1000);
    } else if (rand < 0.8) {
      status = <TrekStatus>"Upcoming";
      departureDate = new Date(now.getTime() + i * 3 * 86400000);
    } else {
      status = <TrekStatus>"Cancelled";
      departureDate = new Date(now.getTime() - i * 1.5 * 86400000);
    }

    const arrivalDate = new Date(departureDate.getTime() + 4 * 86400000);
    const totalSlots = 15 + (i % 20);
    const bookedSlots =
      status === "Upcoming"
        ? Math.floor(totalSlots * 0.3)
        : Math.floor(totalSlots * 0.85);

    const cancelledSlots =
      status === "Cancelled" ? bookedSlots : Math.floor(Math.random() * 2);

    const bookingAmt = bookedSlots * price;
    const platformChg = bookingAmt * 0.1;
    const disputeAmt = status === "Completed" && i % 10 === 0 ? 5000 : 0;

    treks.push({
      tbrId: `${baseTbr}${i.toString().padStart(3, "0")}`,
      serviceName: services[i % services.length],
      sourceCity: sources[i % sources.length],
      destination: destinations[i % destinations.length],
      departure: departureDate.toISOString(),
      arrival: arrivalDate.toISOString(),
      approvedAt: new Date(
        departureDate.getTime() - 15 * 86400000
      ).toISOString(),
      slots: { booked: bookedSlots, total: totalSlots, cancelled: cancelledSlots },
      duration: durations[i % durations.length],
      status,
      price: price + (i % 5) * 1000,
      revenueGenerated: bookingAmt,
      bookedCustomers: [],
      inclusions: ["Guide", "Tents", "Food", "Sleeping Bags"],
      exclusions: ["Personal gear", "Insurance"],
      stages: [],
      accommodations: [],
      financialBreakdown: {
        policy: i % 2 === 0 ? "Standard Policy" : "Flexible Policy",
        bookingsAmount: bookingAmt,
        bookingCount: bookedSlots,
        cancellationAmount:
          status === "Cancelled" ? bookingAmt * 0.5 : 0,
        cancelledTravelers: cancelledSlots,
        disputeAmount: disputeAmt,
        paybackAmount: 0,
        platformCharges: platformChg,
        platformChargeDetails: "10% Platform Fee",
        netAmount:
          bookingAmt -
          platformChg -
          disputeAmt -
          (status === "Cancelled" ? bookingAmt * 0.5 : 0)
      }
    });
  }

  return treks;
};

/* ---------------- SUPPORT DATA ---------------- */

const generateSupportTickets = (vendorId: string): SupportTicket[] =>
  Array.from({ length: 8 }).map((_, i) => ({
    id: `ST-${vendorId}-${100 + i}`,
    dateTime: new Date(Date.now() - i * 2 * 86400000).toISOString(),
    agentId: "AGT-ADM-01",
    agentName: "Karan Mehra",
    category: ["Wallet", "Inventory", "Technical", "Compliance"][i % 4],
    agentReason: `Vendor inquiry #${i + 1}`,
    status: i < 3 ? "Resolved" : i < 6 ? "In Progress" : "Pending",
    lastComment:
      i < 3
        ? "Issue successfully settled."
        : "Under technical review."
  }));

const generateCoupons = (vendorId: string): Coupon[] =>
  Array.from({ length: 6 }).map((_, i) => ({
    id: `CPN-${vendorId}-${i}`,
    code: `TREK${vendorId.slice(-3)}${i}0`,
    description: "Seasonal discount coupon",
    creationDate: new Date().toISOString(),
    startDate: new Date().toISOString(),
    expiryDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    usersAttracted: Math.floor(Math.random() * 200),
    status: i % 3 === 0 ? "Expired" : "Active",
    type: i % 2 === 0 ? "Percentage" : "Fixed Amount",
    discountValue: i % 2 === 0 ? 10 : 500,
    assignedTbrIds: []
  }));

/* ---------------- VENDORS ---------------- */

// export const vendors: Vendor[] = Array.from({ length: 40 }).map((_, i) => {
//   const id = `VEN${(i + 1).toString().padStart(3, "0")}`;
//   const treks = generateTreks(40, `TBR-${id}-`, 8000);

//   const completed = treks.filter(t => t.status === "Completed");
//   const ongoing = treks.filter(t => t.status === "Ongoing");

//   return {
//     id,
//     companyName: `Mountain Ventures ${i}`,
//     companyAddress: "India",
//     ownerName: "Vendor Owner",
//     ownerAddress: "India",
//     location: "India",
//     yoe: 3 + Math.floor(Math.random() * 10),
//     premiumTier:
//       i === 0 ? "Platinum" : i % 5 === 0 ? "Gold" : "None",
//     credibilityScore: 0,
//     contact: { email: `vendor${i}@mail.com`, phone: "+91 9999999999" },
//     status: i % 10 === 0 ? "Suspended" : "Active",
//     lastLogoutAddress: "127.0.0.1",
//     businessType: "Adventure Tourism",
//     businessEntity: "Private Limited",
//     panNumber: "ABCDE1234F",
//     documents: {},
//     bankDetails: {},
//     rating: { average: 4.2, cancellations: 2, disputes: 1 },
//     trekRoutes: {},
//     trekManagement: treks,
//     cancellations: generateCancellationsForVendor(treks),
//     disputes: [],
//     supportTickets: generateSupportTickets(id),
//     wallet: {
//       id: `W-${id}`,
//       status: "Active",
//       totalEarnings: 0,
//       totalWithdrawn: 0,
//       avgRevenuePerTrek: 0,
//       availableBalance: 0,
//       lockedBalance: 0,
//       pendingRefundBalance: treks.filter(t => t.status === "Cancelled").length * 1500,
//       withdrawals: [],
//       transactions: []
//     },
//     coupons: generateCoupons(id),
//     notifications: [],
//     auditTrail: [],
//     reviewSummaries: []
//   };
// });

let vendors: Vendor[] = [];

const fetchVendors = async () => {
  try {
    const response = await apiV1.getVendorManagementList({
      page: 1,
      limit: 40, 
    });
    vendors =  response?.data || response || [];
    if (vendors.length === 0) {
      vendors = Array.from({ length: 40 }).map((_, i) => ({
        id: `VEN${(i + 1).toString().padStart(3, "0")}`,
        companyName: `Mountain Ventures ${i}`,
        companyAddress: "India",
        ownerName: "Vendor Owner",
        ownerAddress: "India",
        location: "India",
        yoe: 3 + Math.floor(Math.random() * 10),
        premiumTier: i === 0 ? "Platinum" : i % 5 === 0 ? "Gold" : "None",
        credibilityScore: (3 + Math.random() * 2).toFixed(2) as any,
        contact: { email: `vendor${i}@mail.com`, phone: "+91 9999999999" },
        status: i % 10 === 0 ? "Suspended" : "Active",
        trekManagement: [], 
        cancellations: [],
        supportTickets: [],
        wallet: {
          id: `W-VEN${(i + 1).toString().padStart(3, "0")}`,
          status: "Active",
          totalEarnings: 0,
          totalWithdrawn: 0,
          availableBalance: 0,
          lockedBalance: 0,
          pendingRefundBalance: 0,
          withdrawals: [],
          transactions: [],
        },
        coupons: [],
        notifications: [],
        auditTrail: [],
        reviewSummaries: [],
        lastLogoutAddress: "127.0.0.1",
        businessType: "Adventure Tourism",
        businessEntity: "Private Limited",
        panNumber: "ABCDE1234F",
        documents: {},
        bankDetails: {},
        rating: { average: 4.2, cancellations: 2, disputes: 1 },
        trekRoutes: {},
        disputes: [],
      }));
    }
    
    return vendors;
  } catch (error) {
    console.error('API fetch failed, using fallback data');
   
    return vendors;
  }
};

vendors = await fetchVendors();
export { vendors };