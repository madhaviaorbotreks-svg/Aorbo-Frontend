
import { Cancellation, Trek, TrekStatus } from "../../../Type/vendorManagementTypes";

const cancellationReasons = [
  'Heavy snowfall blocked the high passes, making the route inaccessible.',
  'Landslide alert issued by local administration for the trekking corridor.',
  'Emergency medical evacuation required for lead guide; substitute unavailable.',
  'Administrative permit denied due to sudden regional security concerns.',
  'Minimum participant count not reached for this specific batch.',
  'Flash flood warning issued for the river crossing sections.',
  'Logistical failure: Key transport partner cancelled operations.',
  'Vendor requested cancellation due to internal equipment audit failure.',
  'Sudden change in local COVID-19 or health regulations in the base camp area.',
  'Forest department closed the trail for seasonal maintenance.'
];

export const generateCancellationsForVendor = (treks: Trek[]): Cancellation[] => {
  // We only generate cancellations for treks that are marked as 'Cancelled'
  // and occasionally for 'Completed' treks to show historical data (though status would ideally match).
  // For realism, let's filter treks where status is Cancelled.
  
  return treks
    .filter(t => t.status === TrekStatus.Cancelled)
    .map((trek, index) => {
      const departureDate = new Date(trek.departure);
      // Cancellation usually happens 1-5 days before departure
      const cancelledDate = new Date(departureDate.getTime() - (Math.floor(Math.random() * 4) + 1) * 24 * 60 * 60 * 1000);
      
      const type: 'Vendor' | 'Admin' = Math.random() > 0.3 ? 'Vendor' : 'Admin';
      const refundAmount = trek.revenueGenerated * (Math.random() * 0.2 + 0.8); // 80-100% refund
      
      return {
        tbrId: trek.tbrId,
        dateTime: cancelledDate.toISOString(),
        reason: cancellationReasons[index % cancellationReasons.length],
        type,
        refundStatus: 'Completed',
        refundAmount: Math.floor(refundAmount),
        bookingPolicy: index % 2 === 0 ? 'Standard' : 'Flexible',
        platformShare: Math.floor(trek.revenueGenerated * 0.05),
        vendorShare: Math.floor(trek.revenueGenerated * 0.1)
      };
    });
};
