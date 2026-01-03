import React, { useState, useMemo } from 'react';
import { TrekSubmission, Vendor, CompletedDeal } from '../../Type/personalizeTrekTypes';
import TrekTable from './Personalized/TrekTable';
import DealModal from './Personalized/DealModal';
import AnalyticsDashboard from './Personalized/AnalyticsDashboard';
import FilterControls from './Personalized/FilterControls';
import CompletedDealsView from './Personalized/CompletedDealsView';

const mockVendors: Vendor[] = [
  { id: 'v1', name: 'Hyderabad Treks', region: ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'] },
  { id: 'v2', name: 'Bangalore Adventures', region: ['Bangalore', 'Mysore', 'Coorg', 'Chikmagalur'] },
  { id: 'v3', name: 'Vizag Mountain Trails', region: ['Visakhapatnam', 'Araku Valley', 'Rajahmundry', 'Kakinada'] },
  { id: 'v4', name: 'Secunderabad Treks', region: ['Secunderabad', 'Medak', 'Sangareddy', 'Hyderabad'] },
];

const mockTrekSubmissions: TrekSubmission[] = [
    { id: 1, submittedAt: '13 Nov 2025, 11:20 am', user: { id: 'CUST008', name: 'Aditi Rao', age: 42, gender: 'Female' }, contact: { phone: '7766554433', email: 'aditi.r@example.com' }, trekDetails: { from: 'Bangalore', to: 'Coorg', state: 'Karnataka' }, preferredDate: '2025-12-27', },
    { id: 2, submittedAt: '13 Nov 2025, 9:15 am', user: { id: 'CUST001', name: 'Aanya Sharma', age: 28, gender: 'Female' }, contact: { phone: '9876543210', email: 'aanya.s@example.in' }, trekDetails: { from: 'Delhi', to: 'Shimla', state: 'Delhi' }, preferredDate: '2025-12-02', },
    { id: 3, submittedAt: '12 Nov 2025, 4:55 pm', user: { id: 'CUST009', name: 'Arjun Reddy', age: 38, gender: 'Male' }, contact: { phone: '6655443322', email: 'arjun.r@example.com' }, trekDetails: { from: 'Hyderabad', to: 'Ananthagiri Hills', state: 'Telangana' }, preferredDate: '2025-11-27', },
    { id: 4, submittedAt: '12 Nov 2025, 1:10 pm', user: { id: 'CUST002', name: 'Rohan Mehta', age: 34, gender: 'Male' }, contact: { phone: '9123456789', email: 'rohan.m@example.in' }, trekDetails: { from: 'Mumbai', to: 'Lonavala', state: 'Maharashtra' }, preferredDate: '2025-11-15', },
    { id: 5, submittedAt: '11 Nov 2025, 10:05 am', user: { id: 'CUST015', name: 'Priya Patel', age: 29, gender: 'Female' }, contact: { phone: '8887776665', email: 'priya.p@example.com' }, trekDetails: { from: 'Visakhapatnam', to: 'Araku Valley', state: 'Andhra Pradesh' }, preferredDate: '2026-01-15', },
    { id: 6, submittedAt: '11 Nov 2025, 9:30 am', user: { id: 'CUST016', name: 'Vikram Singh', age: 45, gender: 'Male' }, contact: { phone: '7778889990', email: 'vikram.s@example.com' }, trekDetails: { from: 'Bangalore', to: 'Chikmagalur', state: 'Karnataka' }, preferredDate: '2025-12-20', },
    { id: 7, submittedAt: '10 Nov 2025, 3:45 pm', user: { id: 'CUST021', name: 'Kavya Iyer', age: 31, gender: 'Female' }, contact: { phone: '9988776655', email: 'kavya.i@example.com' }, trekDetails: { from: 'Warangal', to: 'Pakhal Lake', state: 'Telangana' }, preferredDate: '2025-11-30', },
    { id: 8, submittedAt: '10 Nov 2025, 11:00 am', user: { id: 'CUST022', name: 'Suresh Kumar', age: 52, gender: 'Male'}, contact: { phone: '9876501234', email: 'suresh.k@example.com'}, trekDetails: {from: 'Secunderabad', to: 'Nagarjuna Sagar', state: 'Telangana'}, preferredDate: '2025-12-10'},
    { id: 9, submittedAt: '9 Nov 2025, 5:00 pm', user: { id: 'CUST025', name: 'Deepika Rao', age: 26, gender: 'Female'}, contact: { phone: '8765432109', email: 'deepika.r@example.com'}, trekDetails: {from: 'Mysore', to: 'Ooty', state: 'Karnataka'}, preferredDate: '2026-01-05'},
    { id: 10, submittedAt: '9 Nov 2025, 2:30 pm', user: { id: 'CUST030', name: 'Amit Verma', age: 39, gender: 'Male' }, contact: { phone: '7654321098', email: 'amit.v@example.com' }, trekDetails: { from: 'Araku Valley', to: 'Borra Caves', state: 'Andhra Pradesh' }, preferredDate: '2025-12-18'},
];


const SIMULATED_TODAY = new Date('2025-11-14T15:00:00');

const AdminPersonalizedTrek = () => {
  const [submissions] = useState<TrekSubmission[]>(mockTrekSubmissions);
  const [completedDeals, setCompletedDeals] = useState<CompletedDeal[]>([]);
  const [dealtSubmissionIds, setDealtSubmissionIds] = useState(new Set<number>());
  const [vendors] = useState<Vendor[]>(mockVendors);
  const [currentVendor, setCurrentVendor] = useState<Vendor>(vendors[0]);
  const [selectedSubmission, setSelectedSubmission] = useState<TrekSubmission | null>(null);
  const [activeView, setActiveView] = useState<'submissions' | 'completed'>('submissions');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Male' | 'Female' | 'Other'>('All');


  const handleOpenDeal = (submission: TrekSubmission) => {
    setSelectedSubmission(submission);
  };

  const handleCloseModal = () => {
    setSelectedSubmission(null);
  };
  
  const handleCreateInvoice = (dealData: any, submissionId: number) => {
    const submission = submissions.find(s => s.id === submissionId);
    if (!submission) return;

    let dealForObject: CompletedDeal['dealFor'];

    switch (dealData.dealForType) {
        case 'other_individual':
            dealForObject = {
                type: 'other_individual',
                name: dealData.recipientName,
                details: {
                    age: parseInt(dealData.recipientAge, 10),
                    gender: dealData.recipientGender,
                    phone: dealData.recipientPhone,
                    email: dealData.recipientEmail,
                }
            };
            break;
        case 'entity':
            dealForObject = {
                type: 'entity',
                name: dealData.companyName,
                details: {
                    address: dealData.companyAddress,
                }
            };
            break;
        case 'self':
        default:
            dealForObject = { type: 'self', name: 'For Self' };
            break;
    }
    
    const newDeal: CompletedDeal = {
      id: submission.id,
      submittedAt: submission.submittedAt,
      trekId: `PTI${240800 + submission.id}`,
      submitterDetails: {
        name: dealData.name,
        age: dealData.age,
        gender: dealData.gender,
        id: submission.user.id,
        phone: dealData.phone,
        email: dealData.email
      },
      dealFor: dealForObject,
      from: dealData.fromLocation,
      to: dealData.toLocation,
      pickupLocation: dealData.pickupLocation,
      departureDate: `${new Date(dealData.departureDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric'})}, ${dealData.departureTime}`,
      arrivalDate: `${new Date(dealData.arrivalDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric'})}, ${dealData.arrivalTime}`,
      duration: dealData.duration,
      passengers: parseInt(dealData.numberOfSlots, 10),
      invoiceAmount: parseFloat(dealData.invoiceAmount),
      dealClosed: new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit'}),
      vendorId: currentVendor.id,
      subTravelers: dealData.subTravelers,
    };

    setCompletedDeals(prev => [...prev, newDeal]);
    setDealtSubmissionIds(prev => new Set(prev).add(submissionId));
    handleCloseModal();
  };
  
  const filteredSubmissions = useMemo(() => submissions.filter(submission => {
      const isNotDealt = !dealtSubmissionIds.has(submission.id);
      const preferredDate = new Date(submission.preferredDate);
      preferredDate.setHours(23, 59, 59, 999); // Set to end of day
      const isNotExpired = preferredDate >= SIMULATED_TODAY;
      const isInVendorRegion = currentVendor.region.includes(submission.trekDetails.from);
      const matchesGender = genderFilter === 'All' || submission.user.gender === genderFilter;
      const matchesSearch = searchTerm === '' || 
        submission.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.user.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.trekDetails.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
        submission.trekDetails.to.toLowerCase().includes(searchTerm.toLowerCase());

      return isNotDealt && isNotExpired && isInVendorRegion && matchesGender && matchesSearch;
  }), [submissions, dealtSubmissionIds, currentVendor, genderFilter, searchTerm]);

  const vendorCompletedDeals = useMemo(() => {
    return completedDeals.filter(deal => deal.vendorId === currentVendor.id);
  }, [completedDeals, currentVendor]);

  return (
    <div className="min-h-screen bg-gray-100 text-gray-800">
      <main className="max-w-9xl mx-auto py-8 sm:px-6 lg:px-8">
        <div className="mb-6 px-4 sm:px-0">
            <h1 className="text-xl font-semibold text-gray-800 mb-2">Vendor Account</h1>
            <div className="flex items-center">
              <div className="inline-flex rounded-md shadow-sm" role="group">
                {vendors.map((vendor, index) => (
                  <button
                    key={vendor.id}
                    type="button"
                    onClick={() => setCurrentVendor(vendor)}
                    className={`px-4 py-2 text-sm font-medium border transition-colors focus:z-10 focus:ring-2 focus:ring-blue-500 ${
                        currentVendor.id === vendor.id
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50'
                    } ${
                        index === 0 ? 'rounded-l-lg' : ''
                    } ${
                        index === vendors.length - 1 ? 'rounded-r-lg' : ''
                    }`}
                  >
                    {vendor.name}
                  </button>
                ))}
              </div>
            </div>
        </div>

        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveView('submissions')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                activeView === 'submissions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Personalized Treks ({filteredSubmissions.length})
            </button>
            <button
              onClick={() => setActiveView('completed')}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                activeView === 'completed'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Completed Deals ({vendorCompletedDeals.length})
            </button>
          </nav>
        </div>

        {activeView === 'submissions' ? (
          <>
            <div className="px-4 sm:px-0">
              <AnalyticsDashboard submissions={filteredSubmissions} />
              <FilterControls 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                genderFilter={genderFilter}
                setGenderFilter={setGenderFilter}
              />
            </div>
            <TrekTable submissions={filteredSubmissions} onOpenDeal={handleOpenDeal} />
          </>
        ) : (
          <CompletedDealsView deals={vendorCompletedDeals} simulatedToday={SIMULATED_TODAY}/>
        )}
      </main>
      {selectedSubmission && (
        <DealModal
          submission={selectedSubmission}
          isOpen={!!selectedSubmission}
          onClose={handleCloseModal}
          onSubmit={handleCreateInvoice}
        />
      )}
    </div>
  );
}

export default AdminPersonalizedTrek