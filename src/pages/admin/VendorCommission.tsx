
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Sector, SectorName, VendorStatus, CommissionHistoryEntry, ModalState, TourStep } from '../../Type/vendorCommissionTypes';
import Header from './VendorCommission/Header';
import SectorCard from './VendorCommission/SectorCard';
import CommissionEditorModal from './VendorCommission/CommissionEditorModal';
import CommissionHistoryModal from './VendorCommission/CommissionHistoryModal';
import VendorsListModal from './VendorCommission/VendorsListModal';
import TourGuide from './VendorCommission/TourGuide';
import { apiVendorCommission } from '../../lib/apiVendorCommission';

// --- Credibility Score Calculation Logic (Updated) ---
// Formula: (Rating × 0.60) + (Dispute Score × 0.25) + (Cancellation Score × 0.15)
const calculateCredibilityScore = (
  avgRating: number,
  avgResolutionDays: number,
  vendorFaultCancellations: number
): number => {
  // 1. Rating Score (R) - 60% Weight
  // 4.6–5.0 -> 5.0 | 4.1–4.5 -> 4.0 | 3.6–4.0 -> 3.0 | 3.0–3.5 -> 2.0 | < 3.0 -> 1.0
  let R = 1.0;
  if (avgRating >= 4.6) R = 5.0;
  else if (avgRating >= 4.1) R = 4.0;
  else if (avgRating >= 3.6) R = 3.0;
  else if (avgRating >= 3.0) R = 2.0;
  else R = 1.0;

  // 2. Dispute Resolution Score (D) - 25% Weight
  // Formula: 5 - (Avg Resolution Days * 0.35). Min score 1.
  const D = Math.max(1, 5 - (avgResolutionDays * 0.35));

  // 3. Cancellation Impact Score (C) - 15% Weight
  // Formula: 5 - (Vendor Cancellations * 0.5). Min score 1.
  const C = Math.max(1, 5 - (vendorFaultCancellations * 0.5));

  const weightedScore = 
    (R * 0.60) + 
    (D * 0.25) + 
    (C * 0.15);

  return parseFloat(Math.min(weightedScore, 5.0).toFixed(2));
};

// --- Risk Score Calculation Logic ---
// Formula: (Disputes × 0.40) + (Cancellations × 0.30) + (Status Penalty × 0.30)
const calculateRiskScore = (
  disputes: number,
  cancellations: number,
  status: VendorStatus
): number => {
  // 1. Disputes (40%): Each dispute adds 1.5 risk points (capped at 5.0)
  const disputeRisk = Math.min(disputes * 1.5, 5.0);

  // 2. Cancellations (30%): Each cancellation adds 0.5 risk points (capped at 5.0)
  const cancelRisk = Math.min(cancellations * 0.5, 5.0);

  // 3. Status Penalty (30%)
  let statusPenalty = 0;
  if (status === VendorStatus.Active) statusPenalty = 0;
  else if (status === VendorStatus.Suspended) statusPenalty = 4.0; 
  else if (status === VendorStatus.Banned) statusPenalty = 5.0;

  const weightedRisk = 
    (disputeRisk * 0.40) + 
    (cancelRisk * 0.30) + 
    (statusPenalty * 0.30);

  return parseFloat(weightedRisk.toFixed(2));
};

// Mock Data Generation
const generateMockVendors = (count: number, targetScoreRange: [number, number]) => {
  return Array.from({ length: count }, (_, i) => {
    const id = `VEN-${1000 + i}`;
    
    // Generate base metrics tailored to try and hit the target score range roughly
    const isHighTier = targetScoreRange[0] >= 4.0;
    const isLowTier = targetScoreRange[1] <= 2.5;

    let avgRating, totalRevenue, disputesCount, cancellationsCount, status;
    let avgResolutionDays, vendorFaultCancellations;

    // Status distribution
    const statusRand = Math.random();
    if (isLowTier) {
        status = statusRand > 0.7 ? VendorStatus.Suspended : statusRand > 0.9 ? VendorStatus.Banned : VendorStatus.Active;
    } else {
        status = statusRand > 0.95 ? VendorStatus.Suspended : VendorStatus.Active;
    }

    if (isHighTier) {
        // High Credibility Setup (R=5, D~5, C~5)
        avgRating = parseFloat((Math.random() * (5.0 - 4.6) + 4.6).toFixed(2));
        avgResolutionDays = Math.floor(Math.random() * 3); // 0-2 days
        vendorFaultCancellations = 0;
        
        totalRevenue = Math.floor(Math.random() * 500000) + 600000; 
        disputesCount = Math.floor(Math.random() * 1); // 0
        cancellationsCount = Math.floor(Math.random() * 2); // Low total cancellations
    } else if (isLowTier) {
        // Low Credibility Setup (R=1-2, D~1.5, C~2)
        avgRating = parseFloat((Math.random() * (3.5 - 2.0) + 2.0).toFixed(2));
        avgResolutionDays = Math.floor(Math.random() * 10) + 10; // 10-20 days
        vendorFaultCancellations = Math.floor(Math.random() * 5) + 4; // 4-9 faults
        
        totalRevenue = Math.floor(Math.random() * 250000) + 50000; 
        disputesCount = Math.floor(Math.random() * 4) + 2; 
        cancellationsCount = vendorFaultCancellations + Math.floor(Math.random() * 3); 
    } else {
        // Medium Credibility Setup
        avgRating = parseFloat((Math.random() * (4.5 - 3.6) + 3.6).toFixed(2));
        avgResolutionDays = Math.floor(Math.random() * 5) + 3; // 3-8 days
        vendorFaultCancellations = Math.floor(Math.random() * 3) + 1; // 1-3 faults
        
        totalRevenue = Math.floor(Math.random() * 400000) + 150000; 
        disputesCount = Math.floor(Math.random() * 2); 
        cancellationsCount = vendorFaultCancellations + Math.floor(Math.random() * 2);
    }

    const calculatedCredibility = calculateCredibilityScore(avgRating, avgResolutionDays, vendorFaultCancellations);
    const calculatedRisk = calculateRiskScore(disputesCount, cancellationsCount, status);

    return {
      id: id,
      name: `Vendor ${1000 + i}`,
      contactEmail: `vendor${1000 + i}@example.com`,
      contactPhone: `+1 (555) ${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`,
      status: status,
      credibilityScore: calculatedCredibility,
      riskScore: calculatedRisk,
      avgRating: avgRating,
      avgResolutionDays: avgResolutionDays,
      vendorFaultCancellations: vendorFaultCancellations,
      totalRevenue: totalRevenue,
      disputesCount: disputesCount,
      cancellationsCount: cancellationsCount,
      lastLogin: new Date(new Date().setDate(new Date().getDate() - Math.floor(Math.random() * 90))),
      totalTreks: Math.floor(Math.random() * 100),
    };
  });
};

const INITIAL_SECTORS: Sector[] = [
  {
    id:'1',
    name: SectorName.High,
    currentCommission: 10,
    validFrom: new Date('2025-08-18T00:00:00Z'),
    validTo: new Date('2025-11-17T23:59:59Z'),
    isLocked: true,
    vendors: generateMockVendors(32, [4.0, 5.0]),
    history: [],
  },
  {
    id:'2',
    name: SectorName.Medium,
    currentCommission: 12.5,
    validFrom: new Date(),
    validTo: new Date(),
    isLocked: false,
    vendors: generateMockVendors(115, [2.5, 3.99]),
    history: [],
  },
  {
    id:'3',
    name: SectorName.Low,
    currentCommission: 15,
    validFrom: new Date('2025-11-18T00:00:00Z'),
    validTo: new Date('2025-11-20T23:59:59Z'),
    isLocked: true,
    vendors: generateMockVendors(58, [0.0, 2.49]),
    history: [],
  },
];

// --- Functional Walkthrough Tour Configuration ---
const TOUR_STEPS: TourStep[] = [
    // --- PHASE 1: DASHBOARD & OVERVIEW ---
    {
        targetId: 'app-header',
        title: '1. Commission Command Center',
        content: 'Welcome! This dashboard allows Super Admins to set platform commission rates based on vendor performance. You can analyze vendor data and enforce billing policies from this single view.',
        position: 'bottom'
    },
    {
        targetId: 'sector-card-High Credibility',
        title: '2. Credibility Tiers',
        content: 'Vendors are automatically grouped into Tiers (High, Medium, Low) based on their performance score. \n\nExample: High Credibility vendors usually pay a lower commission (e.g., 10%) as a reward for excellent service.',
    },
    {
        targetId: 'commission-display-High Credibility',
        title: '3. Live Settings',
        content: 'This shows the currently active commission rate for this group. \n\nIf the sector is "Locked" (Grey Badge), these settings are enforced and cannot be changed by standard Admins without an override.',
    },
    
    // --- PHASE 2: DATA ANALYSIS ---
    {
        targetId: 'btn-view-vendors-High Credibility',
        title: '4. Analyzing Vendors',
        content: 'Before changing rates, you should verify the performance of vendors in this tier. Click "View Vendors" to open the detailed analysis grid.',
        actionRequired: true
    },
    {
        targetId: 'vendor-modal-content',
        title: '5. Vendor Data Grid',
        content: 'This is the full list of vendors in this tier. You can see their key metrics like Revenue, Treks Completed, and Risk Factors (Cancellations/Disputes) at a glance.',
        position: 'center'
    },
    {
        targetId: 'credibility-cell-0',
        title: '6. Understanding the Score',
        content: 'How do we rank vendors? \n\nClick on any blue score badge (e.g., "4.85") to see the "Why?". It now uses the new formula: 60% Ratings, 25% Dispute Resolution, and 15% Fault Cancellations.',
        position: 'right'
    },
    {
        targetId: 'vendor-status-filter',
        title: '7. Finding Risky Vendors',
        content: 'Use this filter to quickly isolate "Suspended" or "Banned" vendors. This helps in deciding if the commission rate needs adjustment to cover operational risks.',
        position: 'bottom'
    },
    {
        targetId: 'vendor-modal-close',
        title: '8. Done Analyzing',
        content: 'Once you have reviewed the data, close this window to return to the main dashboard.',
        actionRequired: true
    },
    
    // --- PHASE 3: ACTION & EDITING ---
    {
        targetId: 'btn-edit-High Credibility',
        title: '9. Overriding Settings',
        content: 'Ready to change the rate? Click "Override & Edit". \n\nSince this sector is currently locked, this action is logged as a "Super Admin Override" for audit purposes.',
        actionRequired: true
    },
    {
        targetId: 'commission',
        title: '10. Setting the Rate',
        content: 'Enter the new percentage here. \n\nExample: Raising it to 12% for the next quarter.',
    },
    {
        targetId: 'validity-start-picker',
        title: '11. Validity Period',
        content: 'Select the Start and End dates for this new rate. \n\nThe "Quick Range" buttons below help you instantly set standard billing cycles (e.g., +3 Months).',
    },
    {
        targetId: 'form-validation-btn',
        title: '12. Saving Changes',
        content: 'Click "Save Changes" to apply the new rate immediately. \n\nNote: The button is disabled if your dates are invalid (e.g., End Date is before Start Date).',
        actionRequired: true
    },
    
    // --- PHASE 4: AUDIT & VERIFICATION ---
    {
        targetId: 'sector-card-High Credibility',
        title: '13. Updates Applied',
        content: 'The dashboard is now updated. But how do we confirm this affects vendors?',
    },
    {
        targetId: 'btn-view-vendors-High Credibility',
        title: '14. Real-Time Verification',
        content: 'Click "View Vendors" again. \n\nOur new "Financial Impact Engine" will re-calculate every vendor\'s net pay based on the rate you just saved.',
        actionRequired: true
    },
    {
        targetId: 'vendor-table-header',
        title: '15. Financial Impact Analysis',
        content: 'Look at the "Financial Impact" column. It now shows the updated "Platform Fee" and "Net Pay" split for every single vendor, proving your changes are live.',
        position: 'center'
    },
    {
        targetId: 'vendor-modal-close',
        title: '16. Close Verification',
        content: 'Close the modal to finish the audit.',
        actionRequired: true
    },
    {
        targetId: 'btn-history-High Credibility',
        title: '17. Viewing the Audit Log',
        content: 'Finally, click "History" to see the paper trail. Every modification is permanently recorded here.',
        actionRequired: true
    },
    {
        targetId: 'history-list-container',
        title: '18. Accountability',
        content: 'Here you can see who changed the rate (SuperAdmin), when it happened (UTC timestamp), and exactly what the old vs. new values were.',
    },
    {
        targetId: 'modal-close-button',
        title: '19. Close History',
        content: 'Close the history window to finish.',
        actionRequired: true
    },
    {
        targetId: 'app-header',
        title: '20. Tour Complete',
        content: 'You are now ready to manage the platform economy! \n\nRemember: Changes made here affect the system immediately.',
        position: 'bottom'
    }
];

export default function VendorCommission() {
    const [sectors, setSectors] = useState<Sector[]>(INITIAL_SECTORS);
    const [activeModal, setActiveModal] = useState<ModalState>(null);
    
    // Tour State
    const [isTourOpen, setIsTourOpen] = useState(false);
    const [tourStepIndex, setTourStepIndex] = useState(0);
    const fetchData = useCallback(async () => {
        try {
          // Replace with your actual API service (apiVendorCommission)
          const [sectorsData] = await Promise.all([
            apiVendorCommission?.commissionList({}) // Your service method
          ]);
          console.log('==>sectordata',sectorsData)
          if (sectorsData?.success && Array.isArray(sectorsData.data)) {
            const mappedSectors = sectorsData.data.map((item: any): Sector => ({
              id:item?.id,
              name: item.sector_type as SectorName,
              currentCommission: parseFloat(item.platform_commission),
              validFrom: new Date(item.start_date),
              validTo: new Date(item.end_date),
              isLocked: item.status === 'LOCKED',
              vendors: generateMockVendors(
                item.sector_type === SectorName.Low ? 58 :
                item.sector_type === SectorName.Medium ? 115 : 32,
                item.sector_type === SectorName.High ? [4.0, 5.0] :
                item.sector_type === SectorName.Medium ? [2.5, 3.99] : [0.0, 2.49]
              ),
              history: [],
            }));
            setSectors(mappedSectors);
          }
        } catch (error) {
          console.error("Fetch failure", error);
          
        } finally {
        }
      }, []); // Empty deps since no filters like your FAQ example
    
      // Fetch data on mount
      useEffect(() => {
        fetchData();
      }, [fetchData]);
    const handleOpenModal = (name: 'edit' | 'history', sector: Sector) => {
        switch (name) {
            case 'edit':
                setActiveModal({ name: 'edit', sector });
                // Step 9 -> 10: User clicked Override/Edit
                if (isTourOpen && tourStepIndex === 8) {
                    setTimeout(() => setTourStepIndex(9), 300); 
                }
                break;
            case 'history':
                setActiveModal({ name: 'history', sector });
                // Step 17 -> 18: User clicked History
                if (isTourOpen && tourStepIndex === 16) {
                    setTimeout(() => setTourStepIndex(17), 300);
                }
                break;
        }
    };
    
    const handleOpenVendorsModal = (sectorName: SectorName) => {
        setActiveModal({ name: 'vendors', sectorName });
        // Step 4 -> 5: User clicked View Vendors (First time)
        if (isTourOpen && tourStepIndex === 3) {
            setTimeout(() => setTourStepIndex(4), 300);
        }
        // Step 14 -> 15: User clicked View Vendors (Verification)
        if (isTourOpen && tourStepIndex === 13) {
            setTimeout(() => setTourStepIndex(14), 300);
        }
    };

    const handleCloseModal = () => {
        setActiveModal(null);
        // Step 8 -> 9: User closed Vendors Modal
        if (isTourOpen && tourStepIndex === 7) {
            setTourStepIndex(8);
        }
        // Step 16 -> 17: User closed Vendors Modal (Verification)
        if (isTourOpen && tourStepIndex === 15) {
            setTourStepIndex(16);
        }
        // Step 19 -> 20: User closed History Modal
        if (isTourOpen && tourStepIndex === 18) {
            setTourStepIndex(19);
        }
    };

   // Add this to your service imports at the top
// assuming you have: import { apiVendorCommission } from './path-to-your-service';

const handleUpdateCommission = async (
    sectorId: string,
    sectorName: SectorName,
    newCommission: number,
    newValidFrom: Date,
    newValidTo: Date
  ) => {
    console.log('==>ccc', newValidTo);
    try {
      const commissionData = {
        platform_commission: newCommission,
        start_date: newValidFrom.toISOString().split('T')[0],
        end_date: newValidTo.toISOString().split('T')[0],
        quick_range_months: 3,
      };
      console.log('==>commissiond', commissionData);
  
      const response = await apiVendorCommission.updateCommission(sectorId, commissionData);
      
      if (response.success) {
        setSectors(prevSectors =>
          prevSectors.map(sector => {
            if (sector.name === sectorName) {
              const historyEntry: CommissionHistoryEntry = {
                timestamp: new Date(),
                user: 'SuperAdmin',
                oldCommission: sector.currentCommission,
                newCommission,
                oldValidFrom: sector.validFrom,
                newValidFrom,
                oldValidTo: sector.validTo,
                newValidTo,
              };
  
              // ✅ FIXED: Explicitly type as Sector and ensure all required fields
              const updatedSector: Sector = {
                ...sector,
                id: sectorId,
                currentCommission: newCommission,
                validFrom: newValidFrom,
                validTo: newValidTo,
                isLocked: true,
                history: [historyEntry, ...sector.history],
                // Ensure vendors and other required fields are preserved
                vendors: sector.vendors || [],
                name: sector.name,
              };
              return updatedSector;
            }
            // ✅ FIXED: Explicit return for non-matching sectors
            return sector;
          })
        );
  
        if (isTourOpen && tourStepIndex === 11) {
          setTourStepIndex(12);
        }
  
       
      }
    } catch (error) {
      console.error("Update commission failed:", error);
     
    } finally {
      setActiveModal(null);
    }
  };
  
  
      
    
    const activeModalComponent = useMemo(() => {
        if (!activeModal) return null;

        switch (activeModal.name) {
            case 'edit':
                return (
                    <CommissionEditorModal
                        sector={activeModal.sector}
                        onClose={handleCloseModal}
                        onSave={handleUpdateCommission}
                    />
                );
            case 'history':
                return (
                    <CommissionHistoryModal
                        sector={activeModal.sector}
                        onClose={handleCloseModal}
                    />
                );
            case 'vendors':
                return (
                    <VendorsListModal
                        sectors={sectors}
                        initialSectorName={activeModal.sectorName}
                        onClose={handleCloseModal}
                    />
                );
            default:
                return null;
        }
    }, [activeModal, sectors, isTourOpen, tourStepIndex]);


    return (
        <div className="min-h-screen pb-12">
            <Header onStartTour={() => {
                setIsTourOpen(true);
                setTourStepIndex(0);
                setActiveModal(null); 
            }} />
            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold text-indigo-900">
                        Commission Sectors Dashboard
                    </h1>
                    <div className="text-sm text-indigo-600 font-medium bg-white/50 px-4 py-2 rounded-lg shadow-sm">
                        Overview
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mb-8">
                    {sectors.map(sector => (
                        <SectorCard
                            key={sector.name}
                            sector={sector}
                            onEdit={() => handleOpenModal('edit', sector)}
                            onHistory={() => handleOpenModal('history', sector)}
                            onViewVendors={() => handleOpenVendorsModal(sector.name)}
                        />
                    ))}
                </div>
            </main>
            {activeModalComponent}

            <TourGuide 
                steps={TOUR_STEPS}
                isOpen={isTourOpen}
                currentStepIndex={tourStepIndex}
                onNext={() => setTourStepIndex(i => Math.min(i + 1, TOUR_STEPS.length - 1))}
                onPrev={() => setTourStepIndex(i => Math.max(0, i - 1))}
                onClose={() => setIsTourOpen(false)}
            />
        </div>
    );
}



