import React, { useState, useMemo, FC, useEffect } from 'react';
import { createRoot } from 'react-dom/client';

// --- DATE HELPERS ---
const today = new Date();
const daysAgo = (days:any) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
};
const daysFromNow = (days:any) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
};


// --- MOCK DATA (INDIAN CONTEXT) ---
const vendors = [
    { id: 'VEND01', name: 'Himalayan Escapes', location: 'Himachal Pradesh', contactPerson: 'Ravi Sharma', phone: '9876500001', email: 'ravi@himalayan.com' },
    { id: 'VEND02', name: 'Ganges Trekkers', location: 'Uttarakhand', contactPerson: 'Sunita Joshi', phone: '9876500002', email: 'sunita@ganges.com' },
    { id: 'VEND03', name: 'Deccan Wanderers', location: 'Karnataka', contactPerson: 'Anil Kumar', phone: '9876500003', email: 'anil@deccan.com' },
    { id: 'VEND04', name: 'Western Ghats Adventures', location: 'Maharashtra', contactPerson: 'Priya Singh', phone: '9876500004', email: 'priya@westernghats.com' },
    { id: 'VEND05', name: 'Delhi Trekkers Club', location: 'Delhi', contactPerson: 'Vikram Mehra', phone: '9876500005', email: 'vikram@delhitrekkers.com' },
    { id: 'VEND06', name: 'Rishikesh Rovers', location: 'Uttarakhand', contactPerson: 'Alok Verma', phone: '9876500006', email: 'alok@rishikeshrovers.com' },
    { id: 'VEND07', 'name': 'Himalayan Adventures', location: 'Uttarakhand', contactPerson: 'Neha Gupta', phone: '9876500007', email: 'neha@himalayanadv.com' },
    { id: 'VEND08', name: 'Kerala Green Treks', location: 'Kerala', contactPerson: 'Manoj Pillai', phone: '9876500008', email: 'manoj@keralagreen.com' },
    { id: 'VEND09', name: 'Rajasthan Desert Trails', location: 'Rajasthan', contactPerson: 'Deepak Rathore', phone: '9876500009', email: 'deepak@rajasthantrails.com' },
    { id: 'VEND10', name: 'Kolkata Trekkers', location: 'West Bengal', contactPerson: 'Amit Das', phone: '9876500010', email: 'amit@kolkatatrekkers.com' },
    { id: 'VEND11', name: 'Hyderabad Hikers', location: 'Telangana', contactPerson: 'Swathi Reddy', phone: '9876500011', email: 'swathi@hyderabadhikers.com' },
    { id: 'VEND12', name: 'Charminar Treks', location: 'Telangana', contactPerson: 'Imran Khan', phone: '9876500012', email: 'imran@charminartreks.com' },
    { id: 'VEND13', name: 'Gujarat Trails', location: 'Gujarat', contactPerson: 'Naina Patel', phone: '9876500013', email: 'naina@gujarattrails.com' },
];

const userRequests = [
  { id: 1, userId: 'CUST001', name: 'Aanya Sharma', age: 28, gender: 'Female', phone: '9876543210', email: 'aanya.s@example.in', state: 'Delhi', from: 'Delhi', to: 'Shimla', preferredDate: daysFromNow(20).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(2).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND05', action: 'viewed', timestamp: daysAgo(2).toISOString()}, { vendorId: 'VEND05', action: 'called', timestamp: daysAgo(1).toISOString()}] },
  { id: 2, userId: 'CUST002', name: 'Rohan Mehta', age: 34, gender: 'Male', phone: '9123456789', email: 'rohan.m@example.in', state: 'Maharashtra', from: 'Mumbai', to: 'Lonavala', preferredDate: daysFromNow(30).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(3).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND04', action: 'viewed', timestamp: daysAgo(3).toISOString()}] },
  { id: 3, userId: 'CUST003', name: 'Priya Patel', age: 45, gender: 'Female', phone: '9988776655', email: 'priya.p@example.com', state: 'Uttarakhand', from: 'Dehradun', to: 'Rishikesh', preferredDate: daysFromNow(25).toISOString().split('T')[0], status: 'Deal Completed', completedByVendorId: 'VEND02', submittedAt: daysAgo(10).toISOString(), dealCompletedAt: daysAgo(8).toISOString(), logs: [{ vendorId: 'VEND02', action: 'viewed', timestamp: daysAgo(10).toISOString()}, { vendorId: 'VEND06', action: 'viewed', timestamp: daysAgo(9).toISOString()}, { vendorId: 'VEND02', action: 'called', timestamp: daysAgo(9).toISOString()}, { vendorId: 'VEND02', action: 'deal_completed', timestamp: daysAgo(8).toISOString()}] },
  { id: 4, userId: 'CUST004', name: 'Vikram Singh', age: 31, gender: 'Male', phone: '8877665544', email: 'vikram.s@example.in', state: 'Rajasthan', from: 'Jaipur', to: 'Mount Abu', preferredDate: daysAgo(5).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(15).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND09', action: 'viewed', timestamp: daysAgo(14).toISOString() }] }, // This will be auto-cancelled
  { id: 5, userId: 'CUST008', name: 'Aditi Rao', age: 42, gender: 'Female', phone: '7766554433', email: 'aditi.r@example.com', state: 'Karnataka', from: 'Bangalore', to: 'Coorg', preferredDate: daysFromNow(45).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(1).toISOString(), dealCompletedAt: null, logs: [] },
  { id: 6, userId: 'CUST009', name: 'Arjun Reddy', age: 38, gender: 'Male', phone: '6655443322', email: 'arjun.r@example.com', state: 'Himachal Pradesh', from: 'Manali', to: 'Spiti Valley', preferredDate: daysFromNow(15).toISOString().split('T')[0], status: 'Deal Completed', completedByVendorId: 'VEND01', submittedAt: daysAgo(2).toISOString(), dealCompletedAt: daysAgo(1).toISOString(), logs: [{ vendorId: 'VEND01', action: 'viewed', timestamp: daysAgo(2).toISOString() }, { vendorId: 'VEND01', action: 'deal_completed', timestamp: daysAgo(1).toISOString() }] },
  { id: 7, userId: 'CUST010', name: 'Sneha Iyer', age: 26, gender: 'Female', phone: '9876511122', email: 'sneha.i@example.com', state: 'Telangana', from: 'Hyderabad', to: 'Ananthagiri Hills', preferredDate: daysFromNow(50).toISOString().split('T')[0], status: 'Deal Completed', completedByVendorId: 'VEND12', submittedAt: daysAgo(20).toISOString(), dealCompletedAt: daysAgo(15).toISOString(), logs: [{ vendorId: 'VEND11', action: 'viewed', timestamp: daysAgo(20).toISOString() }, { vendorId: 'VEND12', action: 'viewed', timestamp: daysAgo(19).toISOString() }, { vendorId: 'VEND12', action: 'mailed', timestamp: daysAgo(18).toISOString() }, { vendorId: 'VEND12', action: 'deal_completed', timestamp: daysAgo(15).toISOString() }] },
  { id: 8, userId: 'CUST011', name: 'Rajesh Kumar', age: 48, gender: 'Male', phone: '9112233445', email: 'rajesh.k@example.com', state: 'Kerala', from: 'Kochi', to: 'Munnar', preferredDate: daysAgo(2).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(10).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND08', action: 'viewed', timestamp: daysAgo(10).toISOString() }, { vendorId: 'VEND08', action: 'called', timestamp: daysAgo(9).toISOString() }] }, // This will also be auto-cancelled
  { id: 13, userId: 'CUST016', name: 'Kavya Reddy', age: 29, gender: 'Female', phone: '9123451234', email: 'kavya.r@example.com', state: 'Telangana', from: 'Hyderabad', to: 'Srisailam', preferredDate: daysFromNow(18).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(4).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND11', action: 'viewed', timestamp: daysAgo(4).toISOString() }, { vendorId: 'VEND12', action: 'viewed', timestamp: daysAgo(3).toISOString() }, { vendorId: 'VEND11', action: 'mailed', timestamp: daysAgo(2).toISOString() }] },
  { id: 14, userId: 'CUST017', name: 'Anjali Desai', age: 33, gender: 'Female', phone: '9825098250', email: 'anjali.d@example.com', state: 'Gujarat', from: 'Ahmedabad', to: 'Gir Forest', preferredDate: daysFromNow(60).toISOString().split('T')[0], status: 'Deal Completed', completedByVendorId: 'VEND13', submittedAt: daysAgo(25).toISOString(), dealCompletedAt: daysAgo(22).toISOString(), logs: [{ vendorId: 'VEND13', action: 'viewed', timestamp: daysAgo(25).toISOString() }, { vendorId: 'VEND13', action: 'deal_completed', timestamp: daysAgo(22).toISOString() }] },
  { id: 15, userId: 'CUST018', name: 'Sameer Verma', age: 40, gender: 'Male', phone: '9830098300', email: 'sameer.v@example.com', state: 'West Bengal', from: 'Kolkata', to: 'Sundarbans', preferredDate: daysFromNow(35).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(5).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND10', action: 'viewed', timestamp: daysAgo(5).toISOString() }] },
  { id: 16, userId: 'CUST019', name: 'Fatima Ali', age: 29, gender: 'Female', phone: '9906099060', email: 'fatima.a@example.com', state: 'Uttarakhand', from: 'Srinagar', to: 'Auli', preferredDate: daysFromNow(40).toISOString().split('T')[0], status: 'Assigned', submittedAt: daysAgo(6).toISOString(), dealCompletedAt: null, logs: [{ vendorId: 'VEND07', action: 'viewed', timestamp: daysAgo(6).toISOString() }] },
  { id: 17, userId: 'CUST020', name: 'Harish Patil', age: 52, gender: 'Male', phone: '9890098900', email: 'harish.p@example.com', state: 'Maharashtra', from: 'Pune', to: 'Rajmachi Fort', preferredDate: daysFromNow(10).toISOString().split('T')[0], status: 'Deal Completed', completedByVendorId: 'VEND04', submittedAt: daysAgo(12).toISOString(), dealCompletedAt: daysAgo(11).toISOString(), logs: [{ vendorId: 'VEND04', action: 'viewed', timestamp: daysAgo(12).toISOString() }, { vendorId: 'VEND04', action: 'deal_completed', timestamp: daysAgo(11).toISOString() }] },
  { id: 18, userId: 'CUST021', name: 'Vikram Rathod (Tech Mahindra)', age: 45, gender: 'Male', phone: '9100091000', email: 'vikram.r@techmahindra.com', state: 'Telangana', from: 'Hyderabad', to: 'Horsley Hills', preferredDate: daysFromNow(75).toISOString().split('T')[0], status: 'Deal Completed', completedByVendorId: 'VEND11', submittedAt: daysAgo(30).toISOString(), dealCompletedAt: daysAgo(28).toISOString(), logs: [{ vendorId: 'VEND11', action: 'viewed', timestamp: daysAgo(30).toISOString() }, { vendorId: 'VEND11', action: 'deal_completed', timestamp: daysAgo(28).toISOString() }] },
];

const vendorDeals = [
    { dealClosedDate: daysAgo(8).toISOString(), trekId: 'PTI240801', vendorName: 'Ganges Trekkers', vendorId: 'VEND02', vendorPhone: '9876500002', vendorEmail: 'sunita@ganges.com', userDetails: { name: 'Priya Patel', age: 45, gender: 'Female', userId: 'CUST003', phone: '9988776655', email: 'priya.p@example.com'}, dealFor: { type: 'Existing User', details: null }, from: 'Dehradun', to: 'Rishikesh', pickupLocation: 'Rishikesh Bus Stand', departureDate: daysFromNow(25).toISOString(), duration: 5, passengers: 4, passengersDetails: [{ name: 'Priya Patel', age: 45, gender: 'Female' },{ name: 'Rohan Patel', age: 47, gender: 'Male' },{ name: 'Aarav Patel', age: 16, gender: 'Male' },{ name: 'Anika Patel', age: 14, gender: 'Female' },], invoiceAmount: 55000, isCorporate: false, invoiceUrl: 'https://via.placeholder.com/800x1100.png?text=Invoice+PTI240801' },
    { dealClosedDate: daysAgo(1).toISOString(), trekId: 'PTI240905', vendorName: 'Himalayan Escapes', vendorId: 'VEND01', vendorPhone: '9876500001', vendorEmail: 'ravi@himalayan.com', userDetails: { name: 'Arjun Reddy', age: 38, gender: 'Male', userId: 'CUST009', phone: '6655443322', email: 'arjun.r@example.com'}, dealFor: { type: 'New User', details: { name: 'Meera Reddy', age: 35, gender: 'Female', phone: '9876598765', email: 'meera.r@example.com'} }, from: 'Manali', to: 'Spiti Valley', pickupLocation: 'Manali Mall Road', departureDate: daysFromNow(15).toISOString(), duration: 8, passengers: 3, passengersDetails: [{ name: 'Arjun Reddy', age: 38, gender: 'Male' },{ name: 'Meera Reddy', age: 35, gender: 'Female' },{ name: 'Kabir Singh', age: 39, gender: 'Male' },], invoiceAmount: 98000, isCorporate: false, invoiceUrl: 'https://via.placeholder.com/800x1100.png?text=Invoice+PTI240905' },
    { dealClosedDate: daysAgo(15).toISOString(), trekId: 'PTI240815', vendorName: 'Charminar Treks', vendorId: 'VEND12', vendorPhone: '9876500012', vendorEmail: 'imran@charminartreks.com', userDetails: { name: 'Sneha Iyer', age: 26, gender: 'Female', userId: 'CUST010', phone: '9876511122', email: 'sneha.i@example.com'}, dealFor: { type: 'Existing User', details: null }, from: 'Hyderabad', to: 'Ananthagiri Hills', pickupLocation: 'Hyderabad, Mehdipatnam', departureDate: daysAgo(5).toISOString(), duration: 3, passengers: 6, passengersDetails: [{ name: 'Sneha Iyer', age: 26, gender: 'Female' }, { name: 'Colleague 1', age: 32, gender: 'Male' }, { name: 'Colleague 2', age: 28, gender: 'Female' }, { name: 'Colleague 3', age: 45, gender: 'Male' }, { name: 'Colleague 4', age: 33, gender: 'Female' }, { name: 'Colleague 5', age: 38, gender: 'Male' }], invoiceAmount: 45000, isCorporate: true, entityDetails: { name: 'Innovate Solutions Pvt Ltd', address: 'Hitech City, Hyderabad, Telangana'}, invoiceUrl: 'https://via.placeholder.com/800x1100.png?text=Invoice+PTI240815' },
    { dealClosedDate: daysAgo(22).toISOString(), trekId: 'PTI240725', vendorName: 'Gujarat Trails', vendorId: 'VEND13', vendorPhone: '9876500013', vendorEmail: 'naina@gujarattrails.com', userDetails: { name: 'Anjali Desai', age: 33, gender: 'Female', userId: 'CUST017', phone: '9825098250', email: 'anjali.d@example.com'}, dealFor: { type: 'Existing User', details: null }, from: 'Ahmedabad', to: 'Gir Forest', pickupLocation: 'Hotel Pickup from Ahmedabad', departureDate: daysFromNow(60).toISOString(), duration: 4, passengers: 2, passengersDetails: [{ name: 'Anjali Desai', age: 33, gender: 'Female' }, { name: 'Rahul Desai', age: 35, gender: 'Male' }], invoiceAmount: 32000, isCorporate: false, invoiceUrl: 'https://via.placeholder.com/800x1100.png?text=Invoice+PTI240725' },
    { dealClosedDate: daysAgo(11).toISOString(), trekId: 'PTI240820', vendorName: 'Western Ghats Adventures', vendorId: 'VEND04', vendorPhone: '9876500004', vendorEmail: 'priya@westernghats.com', userDetails: { name: 'Harish Patil', age: 52, gender: 'Male', userId: 'CUST020', phone: '9890098900', email: 'harish.p@example.com'}, dealFor: { type: 'Existing User', details: null }, from: 'Pune', to: 'Rajmachi Fort', pickupLocation: 'Pune, Swargate Bus Stand', departureDate: daysAgo(2).toISOString(), duration: 2, passengers: 5, passengersDetails: [{ name: 'Harish Patil', age: 52, gender: 'Male' }, { name: 'Friend 1', age: 50, gender: 'Male' }, { name: 'Friend 2', age: 55, gender: 'Male' }, { name: 'Friend 3', age: 49, gender: 'Female' }, { name: 'Friend 4', age: 53, gender: 'Male' }], invoiceAmount: 28000, isCorporate: false, invoiceUrl: 'https://via.placeholder.com/800x1100.png?text=Invoice+PTI240820' },
    { dealClosedDate: daysAgo(28).toISOString(), trekId: 'PTI240719', vendorName: 'Hyderabad Hikers', vendorId: 'VEND11', vendorPhone: '9876500011', vendorEmail: 'swathi@hyderabadhikers.com', userDetails: { name: 'Vikram Rathod', age: 45, gender: 'Male', userId: 'CUST021', phone: '9100091000', email: 'vikram.r@techmahindra.com'}, dealFor: { type: 'Existing User', details: null }, from: 'Hyderabad', to: 'Horsley Hills', pickupLocation: 'Tech Mahindra Campus, Hitech City', departureDate: daysFromNow(75).toISOString(), duration: 3, passengers: 25, passengersDetails: [], invoiceAmount: 250000, isCorporate: true, entityDetails: { name: 'Tech Mahindra', address: 'Hitech City, Hyderabad, Telangana' }, invoiceUrl: 'https://via.placeholder.com/800x1100.png?text=Invoice+PTI240719' },
];


// --- HELPER COMPONENTS ---
const StatusBadge: FC<{ status: string }> = ({ status }) => {
    const statusClass = status.toLowerCase().replace(/ /g, '-');
    return <span className={`status-badge status-${statusClass}`}>{status}</span>;
};

const CopyButton: FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const handleCopy = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(textToCopy);
    };
    return (
        <button onClick={handleCopy} className="copy-button" aria-label={`Copy ${textToCopy}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16"><path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1-1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/><path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h3z"/></svg>
        </button>
    );
};

const LOG_ACTIONS:any = {
    submitted: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0v2z"/><path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3z"/></svg>, text: (vendorName:any) => 'Request submitted by user.' },
    assigned_to_vendors: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M15 14s1 0 1-1-1-4-6-4-6 3-6 4 1 1 1 1h10zm-9.995-.944v-.002.002zM3.022 13h9.956a.274.274 0 0 0 .014-.002l.008-.002c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664a1.05 1.05 0 0 0 .022.004zM8 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm-3 2a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>, text: (vendorName:any) => 'Request assigned to relevant vendors.' },
    viewed: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.817 1.192-3.05 3.223-6.828 3.223-3.778 0-6.011-2.031-6.827-3.223z"/><path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/></svg>, text: (vendorName:any) => `Viewed details by ${vendorName}.` },
    called: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.568 17.568 0 0 0 4.168 6.608 17.569 17.569 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.678.678 0 0 0-.58-.122l-2.19.547a1.745 1.745 0 0 1-1.657-.459L5.482 8.062a1.745 1.745 0 0 1-.46-1.657l.548-2.19a.678.678 0 0 0-.122-.58L3.654 1.328zM1.884.511a1.745 1.745 0 0 1 2.612.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.678.678 0 0 0 .178.643l2.457 2.457a.678.678 0 0 0 .644.178l2.189-.547a1.745 1.745 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.634 18.634 0 0 1-7.01-4.42 18.634 18.634 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877L1.885.512z"/></svg>, text: (vendorName:any) => `Called customer via vendor panel by ${vendorName}.` },
    mailed: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M.05 3.555A2 2 0 0 1 2 2h12a2 2 0 0 1 1.95 1.555L8 8.414.05 3.555zM0 4.697v7.104l5.803-3.558L0 4.697zM6.761 8.83l-6.57 4.027A2 2 0 0 0 2 14h12a2 2 0 0 0 1.808-1.144l-6.57-4.027L8 9.586l-1.239-.757zm3.436-.586L16 11.803V4.697l-5.803 3.558z"/></svg>, text: (vendorName:any) => `Emailed customer via vendor panel by ${vendorName}.` },
    deal_completed: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M15.854.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 0 1 .708-.708L12.5 2.793l2.646-2.647a.5.5 0 0 1 .708 0z"/><path d="M1 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>, text: (vendorName:any) => `Deal completed by ${vendorName}.` },
    auto_cancelled: { icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>, text: (vendorName:any) => 'Request automatically cancelled as the preferred date has passed without a deal.' },
};

const PassengerPopover: FC<{ passengers: { name: string; age: number; gender: string }[] }> = ({ passengers }) => {
    return (
        <div className="passenger-popover">
            <div className="popover-header">Passenger Details</div>
            <ul>
                {passengers.map((p, index) => (
                    <li key={index}>
                        <strong>{p.name}</strong> ({p.age}, {p.gender})
                    </li>
                ))}
            </ul>
        </div>
    );
};

const ViewLogsModal: FC<{ user: any; onClose: () => void }> = ({ user, onClose }) => {
    if (!user) return null;

    const events = useMemo(() => {
        const allEvents = [];
        const submissionTime = new Date(user.submittedAt);
        
        allEvents.push({ type: 'submitted', timestamp: submissionTime.toISOString() });
        
        // This event is programmatically added to ensure it always appears after submission.
        const assignedVendors = vendors.filter(v => v.location === user.state);
        if (assignedVendors.length > 0) {
            const assignmentTime = new Date(submissionTime.getTime() + 1000); // 1 second after submission
            allEvents.push({
                type: 'assigned_to_vendors',
                timestamp: assignmentTime.toISOString(),
                vendors: assignedVendors
            });
        }
        
        user.logs.forEach((log:any) => {
            allEvents.push({
                type: log.action,
                timestamp: log.timestamp,
                vendorId: log.vendorId
            });
        });
        
        if (user.status === 'Cancelled') {
            const cancellationDate = new Date(user.preferredDate);
            cancellationDate.setDate(cancellationDate.getDate() + 1);
            allEvents.push({ type: 'auto_cancelled', timestamp: cancellationDate.toISOString() });
        }
        
        return allEvents.sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    }, [user]);
    
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Activity Logs for {user.name} ({user.userId})</h2>
            <button onClick={onClose} className="close-button">&times;</button>
          </div>
          <div className="modal-body">
            <div className="log-timeline">
              {events.map((event:any, index) => {
                  const vendor = vendors.find(v => v.id === event.vendorId);
                  const actionDetails = LOG_ACTIONS[event.type];
                  return (
                      <div className="log-entry" key={`${event.type}-${index}`}>
                          <div className={`log-icon ${event.type}`}>
                              {actionDetails?.icon}
                          </div>
                          <div className="log-details">
                              <span className="action-text">
                                {actionDetails?.text(vendor?.name)}
                              </span>
                              {event.type === 'assigned_to_vendors' && event.vendors.length > 0 && (
                                  <div className="assigned-vendor-list">
                                      <div className="assigned-vendor-list-header">Assigned Vendors:</div>
                                      <ul>
                                          {event.vendors.map((v:any) => <li key={v.id}>{v.name} ({v.location})</li>)}
                                      </ul>
                                  </div>
                              )}
                              <span className="timestamp">{new Date(event.timestamp).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                          </div>
                      </div>
                  );
              })}
            </div>
          </div>
        </div>
      </div>
    );
};

const InvoiceModal: FC<{ invoiceUrl: string; onClose: () => void }> = ({ invoiceUrl, onClose }) => {
    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="invoice-modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>View Invoice</h2>
                    <button onClick={onClose} className="close-button">&times;</button>
                </div>
                <div className="modal-body">
                    <img src={invoiceUrl} alt="Trek Invoice" className="invoice-image" />
                </div>
            </div>
        </div>
    );
};


// --- MAIN VIEWS ---
const UserDetailsView: FC = () => {
    const [viewingLogsFor, setViewingLogsFor]:any = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchFilter, setSearchFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('all');

    const processedUserRequests = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0); // Compare dates only
        return userRequests.map(user => {
            const preferredDate = new Date(user.preferredDate);
            if (user.status !== 'Deal Completed' && preferredDate < now) {
                return { ...user, status: 'Cancelled' };
            }
            return user;
        });
    }, []);

    const dateAndSearchFilteredRequests = useMemo(() => {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const isDateInFilter = (dateStr:any) => {
            const itemDate = new Date(dateStr);
            if (dateFilter === 'all') return true;
            if (dateFilter === 'today') {
                return itemDate >= todayStart && itemDate < new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
            }
            if (dateFilter === 'week') {
                const weekStart = new Date(todayStart);
                weekStart.setDate(todayStart.getDate() - todayStart.getDay());
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 7);
                return itemDate >= weekStart && itemDate < weekEnd;
            }
            if (dateFilter === 'month') {
                return itemDate.getFullYear() === todayStart.getFullYear() && itemDate.getMonth() === todayStart.getMonth();
            }
            return false;
        };

        return processedUserRequests
            .filter(user => 
                user.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
                user.userId.toLowerCase().includes(searchFilter.toLowerCase()) ||
                user.phone.includes(searchFilter) ||
                user.email.toLowerCase().includes(searchFilter.toLowerCase())
            )
            .filter(user => isDateInFilter(user.submittedAt));
    }, [searchFilter, dateFilter, processedUserRequests]);

    const analytics = useMemo(() => {
        const total = dateAndSearchFilteredRequests.length;
        const assigned = dateAndSearchFilteredRequests.filter(u => u.status === 'Assigned').length;
        const dealsCompleted = dateAndSearchFilteredRequests.filter(u => u.status === 'Deal Completed').length;
        const cancelled = dateAndSearchFilteredRequests.filter(u => u.status === 'Cancelled').length;
        return { total, assigned, dealsCompleted, cancelled };
    }, [dateAndSearchFilteredRequests]);

    const filteredUserRequests = useMemo(() => {
        return dateAndSearchFilteredRequests
            .filter(user => statusFilter === 'all' || user.status.toLowerCase().replace(/ /g, '-') === statusFilter)
            .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());
    }, [statusFilter, dateAndSearchFilteredRequests]);

    return (
        <div>
            <div className="analytics-grid">
                <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M1 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path fillRule="evenodd" d="M13.5 5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5z"/></svg></div>
                    <div className="title">Total Requests</div>
                    <div className="value">{analytics.total}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 8l-2.147 2.146a.5.5 0 0 0 .708.708l3-3zM1 8a.5.5 0 0 0 .5.5h11.793l-2.147-2.146a.5.5 0 0 0-.708.708L11.707 8l-2.147 2.146a.5.5 0 0 0 .708.708L12.5 8.5H1.5A.5.5 0 0 0 1 8z"/></svg></div>
                    <div className="title">Assigned</div>
                    <div className="value">{analytics.assigned}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M12.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h1zm-3 0a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h1zm-3 0a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5h1z"/><path d="M14 3a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h12zM2 4a.5.5 0 0 0-.5.5v7a.5.5 0 0 0 .5.5h12a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.5-.5H2z"/><path d="M2.5 8.28a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 0 1h-2a.5.5 0 0 1-.5-.5zm5-2a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1-.5-.5z"/></svg></div>
                    <div className="title">Deals Completed</div>
                    <div className="value">{analytics.dealsCompleted}</div>
                </div>
                 <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg></div>
                    <div className="title">Cancelled</div>
                    <div className="value">{analytics.cancelled}</div>
                </div>
            </div>
            
            <div className="card" style={{marginTop: '24px'}}>
                <div className="filters">
                    <div className="filter-group">
                        <button className={statusFilter === 'all' ? 'active' : ''} onClick={() => setStatusFilter('all')}>All</button>
                        <button className={statusFilter === 'assigned' ? 'active' : ''} onClick={() => setStatusFilter('assigned')}>Assigned</button>
                        <button className={statusFilter === 'deal-completed' ? 'active' : ''} onClick={() => setStatusFilter('deal-completed')}>Deal Completed</button>
                        <button className={statusFilter === 'cancelled' ? 'active' : ''} onClick={() => setStatusFilter('cancelled')}>Cancelled</button>
                    </div>
                     <div className="filter-group">
                        <label>Date:</label>
                        <select value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                            <option value="all">All Time</option>
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                        </select>
                    </div>
                    <input type="text" placeholder="Search by name, ID, phone, or email..." value={searchFilter} onChange={e => setSearchFilter(e.target.value)} />
                </div>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Submitted At</th>
                                <th>User Details</th>
                                <th>Contact</th>
                                <th>Trek Details</th>
                                <th>Preferred Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUserRequests.map(user => (
                                <tr key={user.id}>
                                    <td>{new Date(user.submittedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                    <td>
                                      <div className="info-cell">
                                        <span className="main-info">{user.name}, {user.age}, {user.gender}</span>
                                        <span className="sub-info id-color">{user.userId}</span>
                                      </div>
                                    </td>
                                    <td>
                                      <div className="info-cell">
                                        <span className="main-info">{user.phone} <CopyButton textToCopy={user.phone} /></span>
                                        <span className="sub-info">{user.email} <CopyButton textToCopy={user.email} /></span>
                                      </div>
                                    </td>
                                    <td>
                                      <div className="info-cell">
                                        <span className="main-info">{user.from} to {user.to}</span>
                                        <span className="sub-info">From {user.state}</span>
                                      </div>
                                    </td>
                                    <td>{new Date(user.preferredDate).toLocaleDateString('en-IN')}</td>
                                    <td><StatusBadge status={user.status} /></td>
                                    <td>
                                        <button className="action-button" onClick={() => setViewingLogsFor(user)}>
                                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M4.5 12a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5-.5h-1zm3 0a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5h-1zm3 0a.5.5 0 0 1-.5-.5v-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5h-1z"/><path d="M14 2H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1zM2 1a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V3a2 2 0 0 0-2-2H2z"/></svg>
                                          View Logs
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {viewingLogsFor && <ViewLogsModal user={viewingLogsFor} onClose={() => setViewingLogsFor(null)} />}
        </div>
    );
};

const VendorDealingDetailsView: FC = () => {
    const [viewingInvoiceFor, setViewingInvoiceFor]:any = useState(null);
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchFilter, setSearchFilter] = useState('');
    const [dateFilter, setDateFilter] = useState('all');

    const getTrekStatus = (departureDateStr: string, durationDays: number): string => {
        const now = new Date();
        const departureDate = new Date(departureDateStr);
        const endDate = new Date(departureDate);
        endDate.setDate(endDate.getDate() + durationDays);

        now.setHours(0, 0, 0, 0);
        departureDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        if (endDate < now) {
            return 'Completed';
        } else if (departureDate <= now && endDate >= now) {
            return 'Ongoing';
        } else {
            return 'Upcoming';
        }
    };
    
    const processedDeals = useMemo(() => {
        return vendorDeals.map(deal => {
            const request = userRequests.find(r => r.userId === deal.userDetails.userId);
            const trekStatus = getTrekStatus(deal.departureDate, deal.duration);
            return {
                ...deal,
                submittedAt: request ? request.submittedAt : null,
                trekStatus: trekStatus,
            };
        });
    }, []);
    
    const dateAndSearchFilteredDeals = useMemo(() => {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const isDateInFilter = (dateStr:any) => {
            const itemDate = new Date(dateStr);
            if (dateFilter === 'all') return true;
            if (dateFilter === 'today') {
                return itemDate >= todayStart && itemDate < new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
            }
            if (dateFilter === 'week') {
                const weekStart = new Date(todayStart);
                weekStart.setDate(todayStart.getDate() - todayStart.getDay());
                const weekEnd = new Date(weekStart);
                weekEnd.setDate(weekStart.getDate() + 7);
                return itemDate >= weekStart && itemDate < weekEnd;
            }
            if (dateFilter === 'month') {
                return itemDate.getFullYear() === todayStart.getFullYear() && itemDate.getMonth() === todayStart.getMonth();
            }
            return false;
        };
        
        const lowercasedSearch = searchFilter.toLowerCase();
        return processedDeals
            .filter(deal => 
                deal.trekId.toLowerCase().includes(lowercasedSearch) ||
                deal.vendorName.toLowerCase().includes(lowercasedSearch) ||
                deal.userDetails.name.toLowerCase().includes(lowercasedSearch) ||
                deal.userDetails.userId.toLowerCase().includes(lowercasedSearch) ||
                deal.userDetails.phone.includes(searchFilter) ||
                deal.userDetails.email.toLowerCase().includes(lowercasedSearch)
            )
            .filter(deal => isDateInFilter(deal.dealClosedDate));
    }, [searchFilter, dateFilter, processedDeals]);

    const analytics = useMemo(() => {
        const totalRevenue = dateAndSearchFilteredDeals.reduce((sum, deal) => sum + deal.invoiceAmount, 0);
        const upcoming = dateAndSearchFilteredDeals.filter(d => d.trekStatus === 'Upcoming').length;
        const ongoing = dateAndSearchFilteredDeals.filter(d => d.trekStatus === 'Ongoing').length;
        const completed = dateAndSearchFilteredDeals.filter(d => d.trekStatus === 'Completed').length;
        return { totalRevenue, upcoming, ongoing, completed };
    }, [dateAndSearchFilteredDeals]);

    const finalDeals = useMemo(() => {
        return dateAndSearchFilteredDeals
            .filter(deal => statusFilter === 'all' || deal.trekStatus.toLowerCase() === statusFilter)
            .sort((a, b) => new Date(b.dealClosedDate).getTime() - new Date(a.dealClosedDate).getTime());
    }, [statusFilter, dateAndSearchFilteredDeals]);

    const formatDuration = (days: number): string => {
        if (!days || days <= 0) return '-';
        if (days === 1) return '1d';
        return `${days}d / ${days - 1}n`;
    };

    const calculateArrivalDate = (departureStr: string, duration: number): Date => {
        const arrival = new Date(departureStr);
        arrival.setDate(arrival.getDate() + duration - 1);
        arrival.setHours(17, 0, 0); // Default arrival time 5 PM
        return arrival;
    };

    return (
        <div>
            <div className="analytics-grid">
                <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M1 3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1H1zm12 1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h12zM2 6v9h12V6H2zm4 3.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5z"/></svg></div>
                    <div className="title">Total Revenue</div>
                    <div className="value">₹{analytics.totalRevenue.toLocaleString('en-IN')}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M8.5 5.5a.5.5 0 0 0-1 0v3.34L6.03 9.6a.5.5 0 0 0 .74.67L8 8.86V5.5z"/><path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/></svg></div>
                    <div className="title">Upcoming Treks</div>
                    <div className="value">{analytics.upcoming}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5V14.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5V11h2v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5V7.5a.5.5 0 0 0-.146-.354L8.354 1.146zM15 14.5V7.707l-7-7-7 7V14.5H4V9h8v5.5h3z"/></svg></div>
                    <div className="title">Ongoing Treks</div>
                    <div className="value">{analytics.ongoing}</div>
                </div>
                 <div className="stat-card">
                    <div className="stat-card-icon"><svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M10.854 4.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 6.793l2.646-2.647a.5.5 0 0 1 .708 0z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg></div>
                    <div className="title">Completed Treks</div>
                    <div className="value">{analytics.completed}</div>
                </div>
            </div>
            <div className="card" style={{marginTop: '24px'}}>
                 <div className="filters">
                    <div className="filter-group">
                        <button className={statusFilter === 'all' ? 'active' : ''} onClick={() => setStatusFilter('all')}>All</button>
                        <button className={statusFilter === 'upcoming' ? 'active' : ''} onClick={() => setStatusFilter('upcoming')}>Upcoming</button>
                        <button className={statusFilter === 'ongoing' ? 'active' : ''} onClick={() => setStatusFilter('ongoing')}>Ongoing</button>
                        <button className={statusFilter === 'completed' ? 'active' : ''} onClick={() => setStatusFilter('completed')}>Completed</button>
                    </div>
                     <div className="filter-group">
                        <label>Date Closed:</label>
                        <select value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
                            <option value="all">All Time</option>
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                        </select>
                    </div>
                    <input type="text" placeholder="Search Trek ID, vendor, user name/ID..." value={searchFilter} onChange={e => setSearchFilter(e.target.value)} />
                </div>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Submitted At</th>
                                <th>Trek ID</th>
                                <th>Vendor Details</th>
                                <th>Submitter Details</th>
                                <th>Deal For</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Departure Date</th>
                                <th>Arrival Date</th>
                                <th>Duration</th>
                                <th>Passengers</th>
                                <th>Invoice Amount</th>
                                <th>Deal Closed</th>
                                <th>Trek Status</th>
                                <th>Invoice</th>
                            </tr>
                        </thead>
                        <tbody>
                            {finalDeals.map(deal => {
                                const arrivalDate = calculateArrivalDate(deal.departureDate, deal.duration);
                                return (
                                    <tr key={deal.trekId}>
                                        <td>{deal.submittedAt ? new Date(deal.submittedAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'N/A'}</td>
                                        <td><span className="trek-id">{deal.trekId}</span></td>
                                        <td>
                                          <div className="info-cell">
                                            <span className="main-info">{deal.vendorName}</span>
                                            <span className="sub-info id-color">{deal.vendorId}</span>
                                            <span className="sub-info">{deal.vendorPhone} <CopyButton textToCopy={deal.vendorPhone} /></span>
                                            <span className="sub-info">{deal.vendorEmail} <CopyButton textToCopy={deal.vendorEmail} /></span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className="info-cell">
                                            <span className="main-info">{deal.userDetails.name}, {deal.userDetails.age}, {deal.userDetails.gender}</span>
                                            <span className="sub-info id-color">{deal.userDetails.userId}</span>
                                            <span className="sub-info">{deal.userDetails.phone} <CopyButton textToCopy={deal.userDetails.phone} /></span>
                                            <span className="sub-info">{deal.userDetails.email} <CopyButton textToCopy={deal.userDetails.email} /></span>
                                          </div>
                                        </td>
                                        <td>
                                          <div className="info-cell">
                                            {deal.isCorporate && deal.entityDetails ? (
                                              <>
                                                <span className="main-info">{deal.entityDetails.name}</span>
                                                <span className="sub-info">{deal.entityDetails.address}</span>
                                              </>
                                            ) : deal.dealFor.type === 'New User' && deal.dealFor.details ? (
                                              <>
                                                <span className="main-info">{deal.dealFor.details.name}</span>
                                                <span className="sub-info">{deal.dealFor.details.phone} <CopyButton textToCopy={deal.dealFor.details.phone} /></span>
                                                <span className="sub-info">{deal.dealFor.details.email} <CopyButton textToCopy={deal.dealFor.details.email} /></span>
                                              </>
                                            ) : (
                                              <span className="main-info">For Self</span>
                                            )}
                                          </div>
                                        </td>
                                        <td>
                                            <div className="info-cell">
                                                <span className="main-info">{deal.from}</span>
                                                {deal.pickupLocation && (
                                                <span className="sub-info pickup-location">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16" style={{ flexShrink: 0 }}>
                                                      <path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10zm0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/>
                                                    </svg>
                                                    <span>Pickup: {deal.pickupLocation}</span>
                                                </span>
                                                )}
                                            </div>
                                        </td>
                                        <td>{deal.to}</td>
                                        <td>{new Date(deal.departureDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                        <td>{arrivalDate.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                        <td>{formatDuration(deal.duration)}</td>
                                        <td className="passenger-cell">
                                            <span>{deal.passengers}</span>
                                            {deal.isCorporate ? (
                                                <div className="passenger-popover corporate-note">
                                                    This is a company/entity trek. Passenger details are managed by the entity.
                                                </div>
                                            ) : (
                                                deal.passengersDetails && deal.passengersDetails.length > 0 && (
                                                    <PassengerPopover passengers={deal.passengersDetails} />
                                                )
                                            )}
                                        </td>
                                        <td className="invoice-amount">₹{deal.invoiceAmount.toLocaleString('en-IN')}</td>
                                        <td>{new Date(deal.dealClosedDate).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</td>
                                        <td><StatusBadge status={deal.trekStatus} /></td>
                                        <td>
                                            <button className="action-button" onClick={() => setViewingInvoiceFor(deal.invoiceUrl)}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M1.5 0A1.5 1.5 0 0 0 0 1.5v13A1.5 1.5 0 0 0 1.5 16h13a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 14.5 0h-13zM1 1.5a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 .5.5v13a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-13z"/><path d="M8 11.5a.5.5 0 0 1-.5-.5V5.707L5.354 7.854a.5.5 0 1 1-.708-.708l3-3a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V11a.5.5 0 0 1-.5.5z"/></svg>
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            {viewingInvoiceFor && <InvoiceModal invoiceUrl={viewingInvoiceFor} onClose={() => setViewingInvoiceFor(null)} />}
        </div>
    );
};

const AdminPersonalizedTreks: FC = () => {
    const [activeTab, setActiveTab] = useState('user-details');
    return (
        <div className="dashboard-container">
            <header className="header">
                <h1>
                  <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16"><path d="M8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4.5a.5.5 0 0 0 .5-.5v-4h2v4a.5.5 0 0 0 .5.5H14a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L8.354 1.146zM12 14V9.5a.5.5 0 0 0-.5-.5h-3a.5.5 0 0 0-.5.5V14H3V7.207l5-5 5 5V14h-4z"/></svg>
                  Personalized Treks - Admin Panel
                </h1>
            </header>
            <main>
                <div className="tabs">
                    <button className={`tab-button ${activeTab === 'user-details' ? 'active' : ''}`} onClick={() => setActiveTab('user-details')}>
                        User Details
                    </button>
                    <button className={`tab-button ${activeTab === 'vendor-dealing-details' ? 'active' : ''}`} onClick={() => setActiveTab('vendor-dealing-details')}>
                        Vendor Dealing Details
                    </button>
                </div>
                <div className="tab-content" style={{ paddingTop: '24px' }}>
                    {activeTab === 'user-details' && <UserDetailsView />}
                    {activeTab === 'vendor-dealing-details' && <VendorDealingDetailsView />}
                </div>
            </main>
        </div>
    );
};

export default AdminPersonalizedTreks