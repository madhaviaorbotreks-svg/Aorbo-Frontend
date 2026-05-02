
import { Vendor, VendorStatus, TrekStatus, Customer, Cancellation, Trek } from '../../../Type/vendorManagementTypes';

export const getCredibilityBreakdown = (vendor: Vendor) => {
    // BUG FIX #22: Check if vendor has no ratings and no disputes - return 0 score
    // Handle case where rating, disputes, and cancellations are undefined or empty
    const hasRating = vendor.rating && vendor.rating.average && vendor.rating.average > 0;
    const hasDisputes = vendor.disputes && Array.isArray(vendor.disputes) && vendor.disputes.length > 0;
    const hasCancellations = vendor.cancellations && Array.isArray(vendor.cancellations) && vendor.cancellations.length > 0;
    
    if (!hasRating && !hasDisputes && !hasCancellations) {
        return {
            score: 0,
            components: {
                rating: { score: 0, contribution: 0, raw: 0 },
                disputes: { score: 0, contribution: 0, avgDays: 0, penalty: false },
                cancellations: { score: 0, contribution: 0, count: 0 }
            }
        };
    }

    // 1. Rating Score (R) - 60% Weight
    const avgRating = vendor.rating?.average || 0;
    let rScore = 1.0;
    if (avgRating >= 4.6) rScore = 5.0;
    else if (avgRating >= 4.1) rScore = 4.0;
    else if (avgRating >= 3.6) rScore = 3.0;
    else if (avgRating >= 3.0) rScore = 2.0;
    else if (avgRating === 0) rScore = 0;  // No ratings = 0 score
    
    const rContribution = rScore * 0.60;

    // 2. Dispute Resolution Score (D) - 25% Weight
    let totalDays = 0;
    const disputes = vendor.disputes || [];
    const now = new Date();
    
    if (disputes.length > 0) {
        disputes.forEach(d => {
            const start = new Date(d.dateTime);
            const end = d.status === 'Resolved' ? new Date(d.lastUpdated) : now;
            
            // Safety check for invalid dates
            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                totalDays += 2; // Default penalty for invalid log
            } else {
                const diffTime = Math.abs(end.getTime() - start.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                totalDays += diffDays;
            }
        });
    }
    
    const avgResolutionDays = disputes.length > 0 ? totalDays / disputes.length : 0;
    
    let dScore = disputes.length === 0 ? 0 : 5 - (avgResolutionDays * 0.35);
    
    const hasLongUnresolved = disputes.some(d => {
        if (d.status === 'Pending') {
             const start = new Date(d.dateTime);
             if (isNaN(start.getTime())) return false;
             const diffTime = Math.abs(now.getTime() - start.getTime());
             const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
             return diffDays > 30;
        }
        return false;
    });
    
    if (hasLongUnresolved) dScore -= 1;
    dScore = Math.max(0, Math.min(dScore, 5));
    
    const dContribution = dScore * 0.25;

    // 3. Cancellation Impact Score (C) - 15% Weight
    const vendorCancellations = (vendor.cancellations || []).filter(c => c.type === 'Vendor').length;
    let cScore = vendorCancellations === 0 ? 0 : 5 - (vendorCancellations * 0.5);
    cScore = Math.max(0, Math.min(cScore, 5));
    
    const cContribution = cScore * 0.15;

    const totalScore = parseFloat((rContribution + dContribution + cContribution).toFixed(2));

    return {
        score: isNaN(totalScore) ? 0 : Math.min(5, Math.max(0, totalScore)),
        components: {
            rating: { score: rScore, contribution: rContribution, raw: avgRating },
            disputes: { score: dScore, contribution: dContribution, avgDays: avgResolutionDays, penalty: hasLongUnresolved },
            cancellations: { score: cScore, contribution: cContribution, count: vendorCancellations }
        }
    };
};

export const calculateCredibilityScore = (vendor: Vendor): number => {
    return getCredibilityBreakdown(vendor).score;
};

export const downloadCSV = <T extends object>(
  headers: string[],
  data: T[],
  keys: (keyof T)[],
  filename: string
) => {
    if (data.length === 0) {
        alert("No data to download for the current selection.");
        return;
    }

    const csvContent = [
        headers.join(','),
        ...data.map(row => 
            keys.map(key => {
                const value = row[key];
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            }).join(',')
        )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.href) {
        URL.revokeObjectURL(link.href);
    }
    
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};
