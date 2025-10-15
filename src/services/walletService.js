import { apiVendor } from '../lib/api';

/**
 * Wallet Service - Handles all wallet-related API calls
 */

// Get wallet balance and overview
export const getWalletBalance = async () => {
    try {
        const response = await apiVendor.get('/api/vendor/wallet/balance');
        return response;
    } catch (error) {
        console.error('Error fetching wallet balance:', error);
        throw error;
    }
};

// Get wallet transactions with pagination and filters
export const getWalletTransactions = async (params = {}) => {
    try {
        const {
            page = 1,
            limit = 20,
            search = '',
            type = 'all',
            status = 'all',
        } = params;

        const queryParams = new URLSearchParams();
        if (page) queryParams.append('page', page);
        if (limit) queryParams.append('limit', limit);
        if (search) queryParams.append('search', search);
        if (type && type !== 'all') queryParams.append('type', type);
        if (status && status !== 'all') queryParams.append('status', status);

        const response = await apiVendor.get(`/api/vendor/wallet/transactions?${queryParams.toString()}`);
        return response;
    } catch (error) {
        console.error('Error fetching wallet transactions:', error);
        throw error;
    }
};

// Create withdrawal request
export const createWithdrawal = async (withdrawalData) => {
    try {
        const { amount, selectedTbrs } = withdrawalData;
        
        const response = await apiVendor.post('/api/vendor/wallet/withdrawals', {
            amount: parseFloat(amount),
            selectedTbrs: selectedTbrs || [],
        });
        
        return response;
    } catch (error) {
        console.error('Error creating withdrawal:', error);
        throw error;
    }
};

// Get withdrawal history
export const getWithdrawalHistory = async (params = {}) => {
    try {
        const { page = 1, limit = 10 } = params;

        const queryParams = new URLSearchParams();
        if (page) queryParams.append('page', page);
        if (limit) queryParams.append('limit', limit);

        const response = await apiVendor.get(`/api/vendor/wallet/withdrawals?${queryParams.toString()}`);
        return response;
    } catch (error) {
        console.error('Error fetching withdrawal history:', error);
        throw error;
    }
};

// Get TBR breakdown for withdrawals
export const getTbrBreakdown = async () => {
    try {
        const response = await apiVendor.get('/api/vendor/wallet/tbr-breakdown');
        return response;
    } catch (error) {
        console.error('Error fetching TBR breakdown:', error);
        throw error;
    }
};

// Export wallet data to CSV
export const exportWalletData = async (type = 'transactions', params = {}) => {
    try {
        // This would be implemented based on your backend export functionality
        // For now, we'll use the frontend export functionality
        return { message: 'Export functionality to be implemented' };
    } catch (error) {
        console.error('Error exporting wallet data:', error);
        throw error;
    }
};

// Utility functions for wallet calculations
export const calculateAvailableBalance = (walletData) => {
    if (!walletData) return 0;
    return parseFloat(walletData.availableBalance || 0);
};

export const calculateTotalEarnings = (walletData) => {
    if (!walletData) return 0;
    return parseFloat(walletData.totalEarnings || 0);
};

export const formatCurrency = (amount, currency = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
    }).format(amount);
};

export const formatAmount = (amount) => {
    return `₹${parseFloat(amount || 0).toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

// Validation functions
export const validateWithdrawalAmount = (amount, availableBalance) => {
    const numAmount = parseFloat(amount);
    
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
        return {
            valid: false,
            message: 'Please enter a valid amount',
        };
    }

    if (numAmount > availableBalance) {
        return {
            valid: false,
            message: `Insufficient balance. Available: ${formatAmount(availableBalance)}`,
        };
    }

    if (numAmount < 100) {
        return {
            valid: false,
            message: 'Minimum withdrawal amount is ₹100',
        };
    }

    return {
        valid: true,
        message: 'Valid amount',
    };
};

// Date utilities for withdrawal windows
export const getNextWithdrawalDate = (lastWithdrawalDate) => {
    if (!lastWithdrawalDate) {
        return new Date(); // Can withdraw immediately
    }

    const lastDate = new Date(lastWithdrawalDate);
    
    // Get the end of the week when last withdrawal was made
    const lastWeekEnd = new Date(lastDate);
    lastWeekEnd.setDate(lastDate.getDate() + (6 - lastDate.getDay())); // Saturday
    lastWeekEnd.setHours(23, 59, 59, 999);

    // Next withdrawal available from next Sunday
    const nextAvailableDate = new Date(lastWeekEnd);
    nextAvailableDate.setDate(lastWeekEnd.getDate() + 1);
    nextAvailableDate.setHours(0, 0, 0, 0);

    return nextAvailableDate;
};

export const canWithdrawNow = (lastWithdrawalDate) => {
    const nextWithdrawalDate = getNextWithdrawalDate(lastWithdrawalDate);
    return new Date() >= nextWithdrawalDate;
};

export const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
};

// Transaction type mapping
export const getTransactionTypeLabel = (type) => {
    const typeMap = {
        'BOOKING_CREDIT': 'Booking Payment',
        'COMMISSION_DEBIT': 'Commission',
        'REFUND_DEBIT': 'Refund',
        'REFUND_RESERVED': 'Refund Reserved',
        'WITHDRAWAL_DEBIT': 'Withdrawal',
        'WITHDRAWAL_FAILED': 'Withdrawal Failed',
        'DISPUTE_LOCK': 'Dispute Lock',
        'DISPUTE_RELEASE': 'Dispute Release',
        'ADMIN_ADJUSTMENT': 'Admin Adjustment',
        'PAYOUT_FEE': 'Processing Fee',
        'PAYOUT_NET': 'Payout',
    };
    
    return typeMap[type] || type;
};

// Status mapping
export const getStatusLabel = (status) => {
    const statusMap = {
        'REQUESTED': 'Requested',
        'PROCESSING': 'Processing',
        'SUCCESS': 'Completed',
        'FAILED': 'Failed',
        'CANCELLED': 'Cancelled',
        'MANUAL_HOLD': 'Manual Hold',
        'MANUAL_REVIEW': 'Manual Review',
    };
    
    return statusMap[status] || status;
};

export const getStatusColor = (status) => {
    const colorMap = {
        'REQUESTED': 'bg-blue-100 text-blue-800',
        'PROCESSING': 'bg-yellow-100 text-yellow-800',
        'SUCCESS': 'bg-green-100 text-green-800',
        'FAILED': 'bg-red-100 text-red-800',
        'CANCELLED': 'bg-gray-100 text-gray-800',
        'MANUAL_HOLD': 'bg-orange-100 text-orange-800',
        'MANUAL_REVIEW': 'bg-purple-100 text-purple-800',
    };
    
    return colorMap[status] || 'bg-gray-100 text-gray-800';
};

export default {
    getWalletBalance,
    getWalletTransactions,
    createWithdrawal,
    getWithdrawalHistory,
    getTbrBreakdown,
    exportWalletData,
    calculateAvailableBalance,
    calculateTotalEarnings,
    formatCurrency,
    formatAmount,
    validateWithdrawalAmount,
    getNextWithdrawalDate,
    canWithdrawNow,
    formatDate,
    getTransactionTypeLabel,
    getStatusLabel,
    getStatusColor,
};
