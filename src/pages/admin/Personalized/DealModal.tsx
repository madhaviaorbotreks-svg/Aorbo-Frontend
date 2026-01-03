import React, { useState, useEffect, useCallback } from 'react';
import { TrekSubmission, DealForType, SubTraveler } from '../../../Type/personalizeTrekTypes';

interface DealModalProps {
  submission: TrekSubmission;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any, submissionId: number) => void;
}

const DealModal: React.FC<DealModalProps> = ({ submission, isOpen, onClose, onSubmit }) => {
  const [dealForType, setDealForType] = useState<DealForType>('self');
  
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    phone: '',
    email: '',
    fromLocation: '',
    toLocation: '',
    pickupLocation: '',
    departureDate: '',
    departureTime: '',
    arrivalDate: '',
    arrivalTime: '',
    duration: '',
    numberOfSlots: '1',
    invoiceAmount: '',
    companyName: '',
    companyAddress: '',
    recipientName: '',
    recipientAge: '',
    recipientGender: 'Male',
    recipientPhone: '',
    recipientEmail: '',
  });

  const [subTravelers, setSubTravelers] = useState<SubTraveler[]>([]);

  const resetAndPopulateForm = useCallback(() => {
    if (submission) {
      setFormData({
        name: submission.user.name,
        age: String(submission.user.age),
        gender: submission.user.gender,
        phone: submission.contact.phone,
        email: submission.contact.email,
        fromLocation: submission.trekDetails.from,
        toLocation: submission.trekDetails.to,
        pickupLocation: '',
        departureDate: '', 
        departureTime: '', 
        arrivalDate: '',   
        arrivalTime: '',   
        duration: '',
        numberOfSlots: '1',
        invoiceAmount: '',
        companyName: '',
        companyAddress: '',
        recipientName: '',
        recipientAge: '',
        recipientGender: 'Male',
        recipientPhone: '',
        recipientEmail: '',
      });
      setDealForType('self');
      setSubTravelers([]);
    }
  }, [submission]);

  useEffect(() => {
    if (isOpen) {
      resetAndPopulateForm();
    }
  }, [isOpen, resetAndPopulateForm]);

  useEffect(() => {
    const requiredSubTravelers = Math.max(0, (parseInt(formData.numberOfSlots, 10) || 0) - 1);
    const currentSubTravelers = subTravelers.length;

    if (requiredSubTravelers > currentSubTravelers) {
      const newTravelers = Array(requiredSubTravelers - currentSubTravelers).fill({
        name: '',
        age: '',
        gender: 'Male'
      });
      setSubTravelers(prev => [...prev, ...newTravelers]);
    } else if (requiredSubTravelers < currentSubTravelers) {
      setSubTravelers(prev => prev.slice(0, requiredSubTravelers));
    }
  }, [formData.numberOfSlots, subTravelers.length]);
  
  useEffect(() => {
    if (formData.departureDate && formData.arrivalDate) {
      const startDate = new Date(formData.departureDate);
      const endDate = new Date(formData.arrivalDate);
      
      if (!isNaN(startDate.getTime()) && !isNaN(endDate.getTime()) && endDate >= startDate) {
        const ONE_DAY = 1000 * 60 * 60 * 24;
        const diffTime = endDate.getTime() - startDate.getTime();
        const diffDays = Math.ceil(diffTime / ONE_DAY) + 1;
        const nights = diffDays > 0 ? diffDays - 1 : 0;
        setFormData(prev => ({ ...prev, duration: `${diffDays}d / ${nights}n` }));
      } else {
        setFormData(prev => ({ ...prev, duration: 'Invalid Dates' }));
      }
    } else {
      setFormData(prev => ({ ...prev, duration: '' }));
    }
  }, [formData.departureDate, formData.arrivalDate]);


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' || name === 'recipientAge' ? String(Math.max(1, parseInt(value, 10)) || 1) : value,
    }));
  };

  const handleSlotsBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const numSlots = parseInt(e.target.value, 10);
    if (isNaN(numSlots) || numSlots < 1) {
      setFormData(prev => ({ ...prev, numberOfSlots: '1' }));
    }
  };

  const handleSubTravelerChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updatedTravelers = [...subTravelers];
    updatedTravelers[index] = { ...updatedTravelers[index], [name]: value };
    setSubTravelers(updatedTravelers);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData = {
      ...formData,
      numberOfSlots: parseInt(formData.numberOfSlots, 10) || 1,
      dealForType,
      ...(dealForType !== 'entity' && (parseInt(formData.numberOfSlots, 10) || 1) > 1 && { subTravelers }),
    };
    onSubmit(finalData, submission.id);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-start pt-10 pb-10 overflow-y-auto">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl transform transition-all">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Create Personalized Deal for {submission.user.id}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-3xl font-light">&times;</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-6 max-h-[80vh] overflow-y-auto">
             <div className="grid grid-cols-1 lg:grid-cols-2 lg:gap-x-8">
                {/* LEFT COLUMN */}
                <div className="space-y-6">
                   {/* Deal For Toggle */}
                    <div className="p-4 border rounded-md bg-gray-50 space-y-3">
                        <label className="block text-sm font-medium text-gray-700">This Deal Is For:</label>
                        <div className="flex items-center justify-center p-1 bg-gray-200 rounded-lg">
                            <DealForButton label="For Self" isActive={dealForType === 'self'} onClick={() => setDealForType('self')} />
                            <DealForButton label="Another Person" isActive={dealForType === 'other_individual'} onClick={() => setDealForType('other_individual')} />
                            <DealForButton label="Entity/Company" isActive={dealForType === 'entity'} onClick={() => setDealForType('entity')} />
                        </div>
                    </div>
                     
                    {/* Submitter Details */}
                    <div className="p-4 border rounded-md bg-gray-50 space-y-4">
                        <h3 className="font-semibold text-gray-700">Submitter Details (Contact Person)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <FormInput label="Name" name="name" value={formData.name} onChange={handleChange} />
                          <FormInput label="Age" name="age" type="number" value={formData.age} onChange={handleChange} />
                          <FormSelect label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={['Male', 'Female', 'Other']} />
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput label="Phone" name="phone" value={formData.phone} onChange={handleChange} />
                            <FormInput label="Email" name="email" type="email" value={formData.email} onChange={handleChange} />
                         </div>
                    </div>

                    {/* Conditional Recipient Details */}
                    {dealForType === 'other_individual' && (
                      <div className="p-4 border rounded-md bg-blue-50 space-y-4">
                         <h3 className="font-semibold text-gray-700">Deal Recipient Details</h3>
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                           <FormInput label="Recipient Name" name="recipientName" value={formData.recipientName} onChange={handleChange} />
                           <FormInput label="Recipient Age" name="recipientAge" type="number" value={formData.recipientAge} onChange={handleChange} />
                           <FormSelect label="Recipient Gender" name="recipientGender" value={formData.recipientGender} onChange={handleChange} options={['Male', 'Female', 'Other']} />
                         </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <FormInput label="Recipient Phone" name="recipientPhone" value={formData.recipientPhone} onChange={handleChange} />
                             <FormInput label="Recipient Email" name="recipientEmail" type="email" value={formData.recipientEmail} onChange={handleChange} />
                          </div>
                      </div>
                    )}
                    
                    {/* Conditional Entity Details */}
                    {dealForType === 'entity' && (
                      <div className="p-4 border rounded-md bg-blue-50 space-y-4">
                         <h3 className="font-semibold text-gray-700">Company Details</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormInput label="Company Name" name="companyName" value={formData.companyName} onChange={handleChange}/>
                            <FormInput label="Company Address" name="companyAddress" value={formData.companyAddress} onChange={handleChange}/>
                         </div>
                      </div>
                    )}
                </div>

                {/* RIGHT COLUMN */}
                <div className="space-y-6 mt-6 lg:mt-0">
                    {/* Trek Details */}
                     <div className="p-4 border rounded-md bg-gray-50 space-y-4">
                        <h3 className="font-semibold text-gray-700">Trek & Schedule</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormInput label="From Location" name="fromLocation" value={formData.fromLocation} onChange={handleChange} />
                          <FormInput label="To Location" name="toLocation" value={formData.toLocation} onChange={handleChange} />
                        </div>
                        <div>
                           <FormInput label="Pickup Location / Address" name="pickupLocation" value={formData.pickupLocation} onChange={handleChange} placeholder="e.g., Main Bus Stand, City Center"/>
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-2">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Departure</label>
                                <div className="flex items-center gap-2">
                                    <div className="flex-grow">
                                        <FormInput name="departureDate" type="date" value={formData.departureDate} onChange={handleChange} />
                                    </div>
                                    <div className="w-28">
                                         <FormInput name="departureTime" type="time" value={formData.departureTime} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Arrival</label>
                                <div className="flex items-center gap-2">
                                    <div className="flex-grow">
                                        <FormInput name="arrivalDate" type="date" value={formData.arrivalDate} onChange={handleChange} />
                                    </div>
                                    <div className="w-28">
                                         <FormInput name="arrivalTime" type="time" value={formData.arrivalTime} onChange={handleChange} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="pt-2">
                           <FormInput label="Duration" name="duration" value={formData.duration} onChange={()=>{}} disabled />
                        </div>
                    </div>

                    {/* Slots & Invoice */}
                    <div className="p-4 border rounded-md bg-gray-50 space-y-4">
                        <h3 className="font-semibold text-gray-700">Booking Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormInput label="Number of Slots" name="numberOfSlots" type="number" value={formData.numberOfSlots} onChange={handleChange} onBlur={handleSlotsBlur}/>
                          <FormInput label="Invoice Amount (₹)" name="invoiceAmount" type="number" value={formData.invoiceAmount} onChange={handleChange} placeholder="e.g., 55000" />
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Conditional Sub-traveler Details */}
            {dealForType !== 'entity' && (parseInt(formData.numberOfSlots, 10) || 0) > 1 && (
              <div className="mt-6 p-4 border rounded-md bg-gray-50 space-y-4">
                <h3 className="font-semibold text-gray-700">Additional Traveler Details</h3>
                {subTravelers.map((traveler, index) => (
                    <div key={index} className="p-3 border-t first:border-t-0">
                        <p className="font-medium text-sm text-gray-600 mb-2">Traveler {index + 2}</p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormInput label="Name" name="name" value={traveler.name} onChange={(e) => handleSubTravelerChange(index, e)} />
                            <FormInput label="Age" name="age" type="number" value={traveler.age} onChange={(e) => handleSubTravelerChange(index, e)} />
                            <FormSelect label="Gender" name="gender" value={traveler.gender} onChange={(e) => handleSubTravelerChange(index, e)} options={['Male', 'Female', 'Other']} />
                        </div>
                    </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-6 py-4 bg-gray-50 text-right space-x-3 rounded-b-lg border-t">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700 focus:outline-none">
              Create Invoice
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DealForButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick}) => (
    <button type="button" onClick={onClick} className={`px-3 py-2 text-sm font-medium rounded-md w-full transition-all ${isActive ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:bg-gray-300'}`}>
      {label}
    </button>
);

const FormInput: React.FC<{ label?: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void; type?: string; placeholder?: string; disabled?: boolean; }> = ({ label, name, value, onChange, onBlur, type = 'text', placeholder='', disabled = false }) => (
    <div>
      {label && <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>}
      <input
        type={type}
        name={name}
        id={name}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        className={`${label ? 'mt-1' : ''} block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm disabled:bg-gray-100 disabled:cursor-not-allowed h-11 px-3`}
      />
    </div>
);

const FormSelect: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }> = ({ label, name, value, onChange, options }) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
        <select
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md h-11"
        >
            {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
    </div>
);


export default DealModal;