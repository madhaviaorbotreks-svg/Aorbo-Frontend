// v2 - 1month window fix
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Crown, Zap, Loader2, Calendar, AlertTriangle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { format, startOfYear, endOfYear, eachDayOfInterval, getDay, addDays } from 'date-fns';
import { formatISTDate, createDateRange, addDaysIST, getCurrentISTDate, toISTDate } from '@/lib/istDateUtils';
import { useTrekForm } from '@/contexts/TrekFormContext';
import { apiVendor } from '@/lib/api';

const DatesPricingSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();

    // Local state
    const [badges, setBadges] = useState([]);
    const [badgesLoading, setBadgesLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(getCurrentISTDate().getFullYear());
    const [calendarMonth, setCalendarMonth] = useState(getCurrentISTDate().getMonth()); // 0-indexed month for calendar navigation
    const [lockedMonth, setLockedMonth] = useState(null); // { year, month } — locked once user selects a date
    // Remove local state - now using context state
    // const [autoSelectWeekendsEnabled, setAutoSelectWeekendsEnabled] = useState(false);
    const [showCalendarView, setShowCalendarView] = useState(false);
    const [duplicateWarning, setDuplicateWarning] = useState(null);
    const [duplicateChecking, setDuplicateChecking] = useState(false);
    const [isManuallyUpdating, setIsManuallyUpdating] = useState(false);
    const [hasManualOverrides, setHasManualOverrides] = useState(
        () => formData.selectedServiceDates && formData.selectedServiceDates.length > 0
    );
    const [discountError, setDiscountError] = useState(null);
    // BUG FIX: Separate calendar selection state - starts empty when calendar opens
    const [calendarSelectedDates, setCalendarSelectedDates] = useState([]);
    useEffect(() => {
        if (formData.selectedServiceDates && formData.selectedServiceDates.length > 0) {
            setHasManualOverrides(true);
        }
    }, [formData.selectedServiceDates]);
    // Fetch badges on mount
    useEffect(() => {
        const fetchBadges = async () => {
            try {
                setBadgesLoading(true);
                const response = await apiVendor.getBadges({ is_active: true });
                if (response.success && response.data) {
                    // The badges are directly in response.data array, not response.data.badges
                    setBadges(Array.isArray(response.data) ? response.data : []);
                }
            } catch (error) {
                console.error('❌ Error fetching badges:', error);
            } finally {
                setBadgesLoading(false);
            }
        };
        fetchBadges();
    }, []);

    // Auto-calculate nights from days
    useEffect(() => {
        if (formData.duration_days && formData.duration_days > 0) {
            const nights = Math.max(0, formData.duration_days - 1);
            updateField('duration_nights', nights);

            // Generate duration string
            let durationString = '';
            if (formData.duration_days === 1) {
                durationString = '1 Day';
            } else if (nights === 0) {
                durationString = `${formData.duration_days} Days`;
            } else {
                durationString = `${formData.duration_days} Days ${nights} Night${nights > 1 ? 's' : ''}`;
            }
            updateField('duration', durationString);
        }
    }, [formData.duration_days]);

    // Check for duplicate treks when destination, service dates, operating days, or duration change
    useEffect(() => {
        const checkDuplicates = async () => {
            // Only check if we have destination and date-related data
            if (!formData.destination_id || !formData.duration_days) {
                setDuplicateWarning(null);
                return;
            }

            // Simplified: Use the single selectedServiceDates variable
            let datesToCheck = [];

            if (formData.selectedServiceDates?.length > 0) {
                datesToCheck = formData.selectedServiceDates.map(date => toISTDate(date));
            } else {
                // No dates to check
                setDuplicateWarning(null);
                return;
            }

            // If we have dates to check, create batch objects
            if (datesToCheck.length > 0) {
                const batches = datesToCheck.map(departureDate => {
                    // Day-0 travel logic: departureDate is customer departure (Day-0)
                    // For 5D trek: depart on selected date, trek starts next day, returns on Day 5
                    const customerDepartureDate = departureDate; // Selected date = Day-0 (departure)
                    const trekStartDate = addDaysIST(departureDate, 1); // Day 1 = departure + 1 day
                    const trekEndDate = addDaysIST(departureDate, parseInt(formData.duration_days)); // Day 5 = departure + 5 days

                    return {
                        start_date: formatISTDate(trekStartDate), // Backend expects trek start date
                        end_date: formatISTDate(trekEndDate),
                        capacity: formData.max_participants || 20,
                        booked_slots: 0,
                        available_slots: formData.max_participants || 20
                    };
                });


                try {
                    setDuplicateChecking(true);
                    const response = await apiVendor.checkDuplicateTrek({
                        destination_id: formData.destination_id,
                        batches: batches,
                    });

                    if (response.success && response.data && response.data.hasDuplicate) {
                        setDuplicateWarning(response.data);
                    } else {
                        setDuplicateWarning(null);
                    }
                } catch (error) {
                    console.error("❌ Error checking duplicate trek:", error);
                    setDuplicateWarning(null);
                } finally {
                    setDuplicateChecking(false);
                }
            } else {
                setDuplicateWarning(null);
            }
        };

        // Debounce the check to avoid too many API calls
        const timeoutId = setTimeout(checkDuplicates, 800);
        return () => clearTimeout(timeoutId);
    }, [
        formData.destination_id,
        formData.selectedServiceDates,
        formData.duration_days,
        formData.max_participants
    ]);

    // Optimized date management with memoization
    const generateDatesMemo = useCallback(() => {
        // Skip if user is manually updating dates in calendar
        if (isManuallyUpdating) {
            return null;
        }
        if (hasManualOverrides && !formData.autoSelectWeekendsEnabled) {
            return null;
        }

        // Skip regeneration if user has manually overridden dates and auto-select is ON
        if (hasManualOverrides && formData.autoSelectWeekendsEnabled) {
            return null;
        }

        // Ensure we have service days selected
        if (formData.selectedServiceDays?.length > 0) {
            if (formData.autoSelectWeekendsEnabled && formData.duration_days) {
                // Switch ON: Generate dates for user-selected service days for the year
                const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                const selectedDayNumbers = (formData.selectedServiceDays || []).map(day =>
                    dayNames.indexOf(day.toLowerCase())
                ).filter(num => num !== -1);
                return generateWeekendsOfYear(selectedYear, selectedDayNumbers);
            } else {
                // Switch OFF: Use next occurrences (even without duration_days for preview)
                const displayedDates = getNextOccurrences(formData.selectedServiceDays);
                return displayedDates.map(date => formatISTDate(date));
            }
        } else {
            // Clear dates when no service days selected
            return [];
        }
    }, [formData.selectedServiceDays, formData.autoSelectWeekendsEnabled, formData.duration_days, selectedYear, hasManualOverrides]);

    useEffect(() => {
        const generatedDates = generateDatesMemo();
        if (generatedDates !== null) {
            updateField('selectedServiceDates', generatedDates);
        }
    }, [generateDatesMemo]);

    // BUG FIX: Sync calendar selected dates with formData when auto-select generates dates
    // This ensures the calendar view shows the correct dates when it opens
    // DISABLED: Calendar should start empty to avoid confusion
    // useEffect(() => {
    //     if (showCalendarView && formData.autoSelectWeekendsEnabled && formData.selectedServiceDates) {
    //         // Only sync if calendar is open and auto-select is enabled
    //         setCalendarSelectedDates(formData.selectedServiceDates);
    //     }
    // }, [formData.selectedServiceDates, showCalendarView, formData.autoSelectWeekendsEnabled]);

    // Handle service day selection
    const handleServiceDayChange = (dayId, checked) => {
        const currentDays = formData.selectedServiceDays || [];
        let updatedDays;

        if (checked) {
            updatedDays = [...currentDays, dayId];
        } else {
            updatedDays = currentDays.filter(d => d !== dayId);
        }

        updateField('selectedServiceDays', updatedDays);
        // The useEffect will handle date management automatically
    };

    // Quick select for service days
    const selectServiceDays = (days) => {
        updateField('selectedServiceDays', days);
        // The useEffect will handle date management automatically
    };


    // Handle input changes with validation
    const handleInputChange = (field, value) => {
        updateField(field, value);
    };

    // Handle select changes
    const handleSelectChange = (field, value) => {
        updateField(field, value);

        // Clear discount error when discount type changes
        if (field === 'discount_type') {
            setDiscountError(null);
        }
    };

    // Handle discount value changes with validation
    const handleDiscountValueChange = (value) => {
        // Allow empty field (when user clears the input)
        if (value === '' || value === null || value === undefined) {
            setDiscountError(null);
            updateField('discount_value', '');
            return;
        }

        const discountValue = parseFloat(value);

        // If not a valid number, don't update
        if (isNaN(discountValue)) {
            return;
        }

        // Validate based on discount type
        if (formData.discount_type === 'percentage') {
            if (discountValue > 10) {
                setDiscountError('Percentage discount cannot exceed 10%. This policy ensures fair pricing across all vendors.');
                return; // Don't update the value
            }
        } else if (formData.discount_type === 'fixed') {
            if (discountValue > 500) {
                setDiscountError('Flat discount cannot exceed ₹500. This policy ensures fair pricing across all vendors.');
                return; // Don't update the value
            }
        }

        // Clear error if validation passes
        setDiscountError(null);
        updateField('discount_value', discountValue);
    };

    // Helper function to get next occurrence of each selected operating day
    // FIXED: Calendar now fetches and displays dates starting 15 days from today for a full month (30 days)
    const getNextOccurrences = (serviceDays) => {
        const today = getCurrentISTDate();
        // Apply 15-day lead time, then allow selection for 30 days from that point
        const minimumDate = addDaysIST(today, 15); // 15 days from today (e.g., May 13)
        const maximumDate = addDaysIST(minimumDate, 30); // 30 days from minimum date (e.g., June 13)
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        const nextDates = [];

        // Search day by day from minimumDate to maximumDate
        let current = new Date(minimumDate);
        while (current <= maximumDate) {
            const dayName = dayNames[current.getDay()];
            if (serviceDays.includes(dayName)) {
                nextDates.push(new Date(current));
            }
            current = addDaysIST(current, 1);
        }

        return nextDates.sort((a, b) => a - b);
    };

    const getUpcomingSlots = (serviceDays, trekDuration) => {
        const slots = [];
        const today = getCurrentISTDate();
        // FIXED: Calendar now fetches and displays dates starting 15 days from today for a full month (30 days)
        const minimumDate = addDaysIST(today, 15);
        const maximumDate = addDaysIST(minimumDate, 30); // 30 days from minimum date (full month window)
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

        let current = new Date(minimumDate);
        while (current <= maximumDate) {
            const dayName = dayNames[current.getDay()];
            if (serviceDays.includes(dayName)) {
                const customerDepartureDate = new Date(current);
                const trekEndDate = addDaysIST(current, trekDuration);
                slots.push({
                    startDate: format(customerDepartureDate, 'dd MMM yyyy'),
                    endDate: format(trekEndDate, 'dd MMM yyyy'),
                    duration: `${trekDuration} day${trekDuration > 1 ? 's' : ''}`,
                    dayName: dayName,
                });
            }
            current = addDaysIST(current, 1);
        }

        return slots;
    };

    // Ultra-optimized date click handler with batching
    const handleCalendarDateClick = useCallback((date, isSelected) => {
        const dateStr = formatISTDate(date);
        const currentDates = calendarSelectedDates || [];

        // Fast Set-based lookup for performance with large date lists
        const dateSet = new Set(currentDates);
        const dateExists = dateSet.has(dateStr);

        // Early return if no change needed
        if ((isSelected && !dateExists) || (!isSelected && dateExists)) {
            return;
        }


        // Set flags to prevent useEffect interference
        setIsManuallyUpdating(true);
        setHasManualOverrides(true);

        // Optimized array operations - CORRECTED LOGIC
        let updatedDates;
        if (isSelected) {
            // Date is currently selected, user clicked to REMOVE it
            updatedDates = currentDates.length <= 10
                ? currentDates.filter(d => d !== dateStr)
                : [...dateSet].filter(d => d !== dateStr);
        } else {
            // Date is currently NOT selected, user clicked to ADD it
            updatedDates = currentDates.concat([dateStr]);
        }

        // Batch the update using requestAnimationFrame for smoother UI
        requestAnimationFrame(() => {
            setCalendarSelectedDates(updatedDates);

            // Clear the flag after sufficient delay to prevent useEffect interference
            setTimeout(() => {
                setIsManuallyUpdating(false);
            }, 500);
        });
    }, [calendarSelectedDates]);

    const blockInvalidNumberKeys = (e) => {
        if (['+', '-', '.', 'e', 'E'].includes(e.key)) {
            e.preventDefault();
        }
    };

    // BUG FIX: Restricted Price per Person (₹) input to a maximum
    // of 5 digits (1–99999). The 6th digit is now blocked at keypress
    // level. Decimal/float values are not allowed — only integers
    // are accepted. Validation applied at input, onChange, form
    // submission, and backend levels.
    const blockPriceOverFiveDigits = (e) => {
        // Block decimal point, +, -, e, E at all times
        if (['+', '-', '.', 'e', 'E'].includes(e.key)) {
            e.preventDefault();
            return;
        }
        // Allow control keys (Backspace, Delete, Arrow keys, Tab, etc.)
        if (e.key.length > 1) return;
        // Block the 6th digit
        const currentValue = e.target.value.replace('-', '');
        if (currentValue.length >= 5) {
            e.preventDefault();
        }
    };

    // BUG FIX: Restricted trek duration (number of days) input to
    // a maximum of 2 digits (1–99). Input is now locked to prevent
    // entering 3-digit numbers (100 and above). Validation applied
    // at both input level and form submission level.
    const blockDurationOverTwoDigits = (e) => {
        // Block +, -, ., e, E as usual
        if (['+', '-', '.', 'e', 'E'].includes(e.key)) {
            e.preventDefault();
            return;
        }
        // Allow control keys (Backspace, Delete, Arrow keys, Tab, etc.)
        if (e.key.length > 1) return;
        // If the resulting value would be 3+ digits, block the keypress
        const currentValue = e.target.value;
        if (currentValue.replace('-', '').length >= 2 && !['Backspace', 'Delete'].includes(e.key)) {
            e.preventDefault();
        }
    };

    // BUG FIX: Restricted Total Group Size input to a maximum
    // of 2 digits (0–99). The 3rd digit is now blocked at keypress
    // level. Values of 100 and above are rejected. Validation
    // applied at input, onChange, form submission, and backend levels.
    const blockGroupSizeOverTwoDigits = (e) => {
        // Block +, -, ., e, E at all times
        if (['+', '-', '.', 'e', 'E'].includes(e.key)) {
            e.preventDefault();
            return;
        }
        // Allow control keys (Backspace, Delete, Arrow keys, Tab, etc.)
        if (e.key.length > 1) return;
        // Block the 3rd digit
        const currentValue = e.target.value.replace('-', '');
        if (currentValue.length >= 2) {
            e.preventDefault();
        }
    };

    // Simplified toggle handler - useEffect handles all date management
    const toggleAutoSelectWeekends = () => {
        const newValue = !formData.autoSelectWeekendsEnabled;

        // Validate that service days are selected before enabling auto-select
        if (newValue && (!formData.selectedServiceDays || formData.selectedServiceDays.length === 0)) {
            alert('Please select at least one service day before enabling auto-select.');
            return;
        }

        // Validate that duration is set for auto-generation
        if (newValue && !formData.duration_days) {
            alert('Please set the trek duration (days) before enabling auto-select.');
            return;
        }

        // Clear manual overrides when toggling auto-select
        setHasManualOverrides(false);

        updateField('autoSelectWeekendsEnabled', newValue);

        // Show calendar view when enabled
        if (newValue) {
            setShowCalendarView(true);
            // BUG FIX: Initialize calendar with empty state so user can manually select dates
            // This prevents confusion from auto-populated dates
            setCalendarSelectedDates([]);
        }

        // The useEffect will automatically handle date population based on switch state
    };

    // Generate dates for current month only (future dates only) - RETURNS FORMATTED STRINGS
    // FIXED: Calendar now fetches and displays dates starting 15 days from today for a full month (30 days)
    const generateWeekendsOfYear = (year = getCurrentISTDate().getFullYear(), dayNumbers = []) => {
        // Return empty array if no day numbers provided
        if (!dayNumbers || dayNumbers.length === 0) {
            return [];
        }

        const weekends = [];
        const today = getCurrentISTDate();
        const currentYear = today.getFullYear();

        // Only generate dates for current year
        if (year !== currentYear) {
            return [];
        }

        // FIXED: Use consistent 15-day buffer, then 30-day window for all date generation
        const minimumDate = addDaysIST(today, 15); // 15 days from today (e.g., May 13)
        const maximumDate = addDaysIST(minimumDate, 30); // 30 days from minimum date (e.g., June 13)

        // Generate dates within the specified range
        let current = new Date(minimumDate);
        while (current <= maximumDate) {
            const dayOfWeek = getDay(current);
            if (dayNumbers.includes(dayOfWeek)) {
                weekends.push(formatISTDate(current));
            }
            current = addDaysIST(current, 1);
        }

        return weekends;
    };

    // Service days configuration
    const serviceDays = [
        { id: 'monday', label: 'Mon', popular: false },
        { id: 'tuesday', label: 'Tue', popular: false },
        { id: 'wednesday', label: 'Wed', popular: false },
        { id: 'thursday', label: 'Thu', popular: true },
        { id: 'friday', label: 'Fri', popular: true },
        { id: 'saturday', label: 'Sat', popular: true },
        { id: 'sunday', label: 'Sun', popular: false },
    ];

    return (
        <div className="space-y-6">
            {/* Trek Duration Section */}
                <div>
                    <h4 className="text-md font-medium mb-4">Trek Duration</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <Label htmlFor="durationDays">
                                Number of Days *
                            </Label>
                            <Input
                                id="durationDays"
                                name="durationDays"
                                type="number"
                                value={formData.duration_days || ''}
                                onChange={(e) => {
                                    // BUG FIX: Restricted trek duration (number of days) input to
                                    // a maximum of 2 digits (1–99). Input is now locked to prevent
                                    // entering 3-digit numbers (100 and above). Validation applied
                                    // at both input level and form submission level.
                                    const raw = e.target.value === '' ? '' : parseInt(e.target.value) || 0;
                                    if (raw !== '' && raw > 99) return; // block values >= 100
                                    handleInputChange('duration_days', raw);
                                }}
                                onKeyDown={blockDurationOverTwoDigits}
                                placeholder="Enter days"
                                min="1"
                                max="99"
                                className={validationErrors.duration_days ? 'border-red-500' : ''}
                            />
                            {validationErrors.duration_days && (
                                <p className="text-red-500 text-xs mt-1">
                                    {validationErrors.duration_days}
                                </p>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="durationNights">
                                Number of Nights
                            </Label>
                            <Input
                                id="durationNights"
                                name="durationNights"
                                type="number"
                                value={formData.duration_nights}
                                readOnly
                                className="bg-gray-50"
                                placeholder="Auto-calculated"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Automatically calculated (Days - 1)
                            </p>
                        </div>
                        <div className="md:col-span-1">
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                                <h6 className="text-xs font-medium text-blue-800 mb-1">Day-0 Travel Logic</h6>
                                <div className="text-xs text-blue-700">
                                    <div>• <strong>Day-0</strong>: Travel day (departure)</div>
                                    <div>• <strong>Day-1</strong>: Trek start date</div>
                                    <div>• <strong>Nights</strong>: {formData.duration_nights || 0} total</div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <Label htmlFor="duration">
                                Duration (Auto-generated)
                            </Label>
                            <Input
                                id="duration"
                                name="duration"
                                value={formData.duration}
                                readOnly
                                className="bg-gray-50"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                This field is automatically generated based on days and nights
                            </p>
                        </div>
                    </div>
                </div>

                {/* Pricing Section */}
                <div>
                    <h4 className="text-md font-medium mb-4">Pricing</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="price">
                                Price per Person (₹) *
                            </Label>
                            <Input
                                id="price"
                                name="price"
                                type="number"
                                value={formData.base_price}
                                onChange={(e) => {
                                    // BUG FIX: Restricted Price per Person (₹) input to a maximum
                                    // of 5 digits (1–99999). The 6th digit is now blocked at keypress
                                    // level. Decimal/float values are not allowed — only integers
                                    // are accepted. Validation applied at input, onChange, form
                                    // submission, and backend levels.
                                    const raw = e.target.value === '' ? '' : parseInt(e.target.value) || 0;
                                    if (raw !== '' && raw > 99999) return; // block values >= 100000
                                    handleInputChange('base_price', raw);
                                }}
                                onKeyDown={blockPriceOverFiveDigits}
                                placeholder="Enter price"
                                min="1"
                                max="99999"
                                step="1"
                                className={validationErrors.base_price ? 'border-red-500' : ''}
                            />
                            {validationErrors.base_price && (
                                <p className="text-red-500 text-xs mt-1">
                                    {validationErrors.base_price}
                                </p>
                            )}
                        </div>
                        <div>
                            <Label htmlFor="maxParticipants">
                                Total Group Size *
                            </Label>
                            <Input
                                id="maxParticipants"
                                type="number"
                                value={formData.max_participants || ''}
                                onChange={(e) => {
                                    // BUG FIX: Restricted Total Group Size input to a maximum
                                    // of 2 digits (0–99). The 3rd digit is now blocked at keypress
                                    // level. Values of 100 and above are rejected. Validation
                                    // applied at input, onChange, form submission, and backend levels.
                                    const raw = e.target.value === '' ? null : parseInt(e.target.value);
                                    if (raw !== null && raw > 99) return; // block values >= 100
                                    handleInputChange('max_participants', raw);
                                }}
                                onKeyDown={blockGroupSizeOverTwoDigits}
                                placeholder="Enter maximum number of participants"
                                min="0"
                                max="99"
                                className={validationErrors.max_participants ? 'border-red-500' : ''}
                            />
                            {validationErrors.max_participants && (
                                <p className="text-red-500 text-xs mt-1">
                                    {validationErrors.max_participants}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Discount Section */}
                <div>
                    <h4 className="text-md font-medium mb-4">Discount Settings</h4>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                            <Checkbox
                                id="hasDiscount"
                                checked={formData.has_discount}
                                onCheckedChange={(checked) => {
                                    handleInputChange('has_discount', checked);
                                    // Clear discount error when unchecking
                                    if (!checked) {
                                        setDiscountError(null);
                                    }
                                }}
                            />
                            <Label htmlFor="hasDiscount">
                                Has Discount
                            </Label>
                        </div>

                        {formData.has_discount && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="discountType">
                                        Discount Type
                                    </Label>
                                    <Select
                                        value={formData.discount_type}
                                        onValueChange={(value) =>
                                            handleSelectChange('discount_type', value)
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select discount type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">
                                                Percentage (%)
                                            </SelectItem>
                                            <SelectItem value="fixed">
                                                Fixed Amount (₹)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {validationErrors.discount_type && (
                                        <p className="text-red-500 text-xs mt-1">
                                            {validationErrors.discount_type}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <Label htmlFor="discountValue">
                                        Discount Value
                                    </Label>
                                    <Input
                                        id="discountValue"
                                        name="discountValue"
                                        type="number"
                                        value={formData.discount_value === '' || formData.discount_value === null || formData.discount_value === undefined ? '' : formData.discount_value}
                                        onChange={(e) => handleDiscountValueChange(e.target.value === '' ? '' : parseInt(e.target.value) || 0)}
                                        onKeyDown={blockInvalidNumberKeys}
                                        placeholder={
                                            formData.discount_type === 'percentage'
                                                ? 'Enter percentage (max 10%)'
                                                : 'Enter amount (max ₹500)'
                                        }
                                        min="0"
                                        max={formData.discount_type === 'percentage' ? '10' : '500'}
                                        step="0.01"
                                        className={discountError || validationErrors.discount_value ? 'border-red-500' : ''}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {formData.discount_type === 'percentage'
                                            ? 'Maximum: 10% (Policy: Fair pricing across vendors)'
                                            : 'Maximum: ₹500 (Policy: Fair pricing across vendors)'}
                                    </p>
                                    {discountError && (
                                        <Alert variant="destructive" className="mt-2">
                                            <AlertCircle className="h-4 w-4" />
                                            <AlertDescription className="text-sm">
                                                {discountError}
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                    {validationErrors.discount_value && (
                                        <p className="text-red-500 text-xs mt-1">
                                            {validationErrors.discount_value}
                                        </p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Trek CTAs & Badges */}
                <div>
                    <h4 className="text-md font-medium mb-4">Trek CTAs & Badges</h4>
                    <p className="text-sm text-gray-600 mb-4">
                        Select badges that apply to this trek to help users understand its characteristics:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {!badgesLoading ? (
                            badges.map((badge) => (
                                <div
                                    key={badge.id}
                                    className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <Checkbox
                                        id={`badge-${badge.id}`}
                                        checked={formData.badge_id === badge.id}
                                        onCheckedChange={(checked) =>
                                            handleSelectChange(
                                                'badge_id',
                                                checked ? badge.id : null
                                            )
                                        }
                                        className="data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                                    />
                                    <Label
                                        htmlFor={`badge-${badge.id}`}
                                        className="flex items-center space-x-2 cursor-pointer flex-1"
                                    >
                                        <span
                                            className="text-lg"
                                            style={{ color: badge.color }}
                                        >
                                            {badge.icon}
                                        </span>
                                        <div className="flex-1">
                                            <div className="font-medium text-sm">
                                                {badge.name}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {badge.description}
                                            </div>
                                        </div>
                                    </Label>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-4">
                                <div className="flex items-center justify-center gap-2 text-gray-500">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span className="text-sm">Loading badges...</span>
                                </div>
                            </div>
                        )}
                    </div>
                    {badges.length === 0 && !badgesLoading && (
                        <div className="text-center py-4 text-gray-500">
                            <Crown className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                            <p className="text-sm">No badges available</p>
                        </div>
                    )}
                </div>

                {/* Service Days & Auto-Slot Reservation */}
                <div>
                    <h4 className="text-md font-medium mb-4">
                        Service Days & Auto-Slot Reservation
                    </h4>
                    <div className="space-y-6">
                        {!showCalendarView ? (
                            <>
                                <div>
                                    <Label className="text-sm font-semibold text-gray-700">
                                        Select Your Operating Days *
                                    </Label>
                                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mt-3">
                                        {serviceDays.map((day) => (
                                            <div key={day.id} className="relative">
                                                <div className="flex items-center space-x-2">
                                                    <Checkbox
                                                        id={day.id}
                                                        checked={(formData.selectedServiceDays || []).includes(day.id)}
                                                        onCheckedChange={(checked) =>
                                                            handleServiceDayChange(day.id, checked)
                                                        }
                                                    />
                                                    <Label
                                                        htmlFor={day.id}
                                                        className={`text-sm cursor-pointer ${day.popular ? 'font-semibold text-orange-700' : ''
                                                            }`}
                                                    >
                                                        {day.label}
                                                    </Label>
                                                </div>
                                                {day.popular && (
                                                    <Badge className="absolute -top-2 -right-2 bg-orange-100 text-orange-800 text-xs px-1 py-0">
                                                        Popular
                                                    </Badge>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    {/* Quick Select Buttons */}
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => selectServiceDays(['thursday', 'friday', 'saturday'])}
                                            className="text-orange-600 border-orange-300 hover:bg-orange-50"
                                        >
                                            Weekend Package (Thu-Sat)
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => selectServiceDays(['friday', 'saturday', 'sunday'])}
                                            className="text-orange-600 border-orange-300 hover:bg-orange-50"
                                        >
                                            Weekend (Fri-Sun)
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => selectServiceDays(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'])}
                                            className="text-orange-600 border-orange-300 hover:bg-orange-50"
                                        >
                                            All Days
                                        </Button>
                                    </div>
                                    {validationErrors.selectedServiceDays && (
                                        <div className="text-red-500 text-sm mt-2">
                                            {Array.isArray(validationErrors.selectedServiceDays)
                                                ? validationErrors.selectedServiceDays.map((error, index) => (
                                                    <div key={index}>{error}</div>
                                                ))
                                                : validationErrors.selectedServiceDays
                                            }
                                        </div>
                                    )}
                                    {/* BUG FIX: Added required field validation for all red star (*)
                                marked fields in the Trek Creation form. Form submission is
                                now blocked if any mandatory red star field is left empty. */}
                                    {validationErrors.selectedServiceDates && (
                                        <p className="text-red-500 text-sm mt-2" id="selectedServiceDates-error">
                                            {validationErrors.selectedServiceDates}
                                        </p>
                                    )}
                                </div>

                                {/* Auto-Select Weekends Feature */}
                                <div className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4">
                                    <div className="flex items-center gap-2 mb-3">
                                        <Zap className="h-4 w-4 text-blue-600" />
                                        <h5 className="text-base font-semibold">
                                            Auto-Generate Year Schedule
                                        </h5>
                                    </div>
                                    <p className="text-sm text-blue-700 mb-4">
                                        Automatically generate trek schedules for the selected year based on your operating days and trek duration.
                                        You can still manually override dates in the calendar view later.
                                    </p>

                                    {/* Preview what will be generated */}
                                    {formData.selectedServiceDays?.length > 0 && formData.duration_days && (
                                        <div className="bg-blue-100 border border-blue-300 rounded-md p-3 mb-4">
                                            <h6 className="text-sm font-medium text-blue-800 mb-2">Generation Preview:</h6>
                                            <ul className="text-xs text-blue-700 space-y-1">
                                                <li>• <strong>Operating Days:</strong> {formData.selectedServiceDays.map(day =>
                                                    day.charAt(0).toUpperCase() + day.slice(1)).join(', ')}</li>
                                                <li>• <strong>Trek Duration:</strong> {formData.duration_days} day{formData.duration_days > 1 ? 's' : ''}</li>
                                                <li>• <strong>Year:</strong> {selectedYear}</li>
                                                <li>• <strong>Group Size:</strong> {formData.max_participants || 'Not set'} participants</li>
                                                <li>• <strong>Price:</strong> ₹{formData.base_price || 'Not set'} per person</li>
                                            </ul>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div>
                                                <Label className="text-sm font-medium">
                                                    Select Year
                                                </Label>
                                                <Select
                                                    value={selectedYear.toString()}
                                                    onValueChange={(value) =>
                                                        setSelectedYear(parseInt(value))
                                                    }
                                                >
                                                    <SelectTrigger className="w-32 mt-1 border-2 focus:border-blue-500">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {Array.from({ length: 3 }, (_, i) =>
                                                            getCurrentISTDate().getFullYear() + i
                                                        ).map((year) => (
                                                            <SelectItem key={year} value={year.toString()}>
                                                                {year}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>

                                            <div className="flex items-center space-x-3">
                                                <Switch
                                                    id="auto-select-weekends"
                                                    checked={formData.autoSelectWeekendsEnabled}
                                                    onCheckedChange={() => toggleAutoSelectWeekends()}
                                                    className="data-[state=checked]:bg-blue-600"
                                                />
                                                <Label
                                                    htmlFor="auto-select-weekends"
                                                    className="text-sm font-medium"
                                                >
                                                    Auto-select for chosen service days in {selectedYear}
                                                </Label>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="bg-white p-3 rounded-lg border border-blue-200 mt-4">
                                        <p className="text-sm text-blue-700 font-medium mb-1">
                                            What this does:
                                        </p>
                                        <ul className="text-xs text-blue-600 space-y-1">
                                            <li>• Toggle ON to automatically select all dates for your chosen operating days for {selectedYear}</li>
                                            <li>• Toggle OFF to clear all selected dates</li>
                                            <li>• Calendar view opens for manual date override</li>
                                            <li>• You can toggle OFF holidays or unavailable dates</li>
                                            <li>• You can toggle ON additional custom dates</li>
                                            <li>• Final selection will be saved to your trek schedule</li>
                                        </ul>
                                    </div>
                                </div>

                                {/* Available Service Slots (when toggle is OFF) */}
                                {formData.selectedServiceDays?.length > 0 &&
                                    formData.duration_days > 0 &&
                                    !formData.autoSelectWeekendsEnabled && (
                                        <div className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4">
                                            <div className="flex items-center gap-2 mb-3">
                                                <Calendar className="h-4 w-4 text-blue-600" />
                                                <h5 className="text-base font-semibold">
                                                    Available Service Slots
                                                    {formData.selectedServiceDates?.length > 0 && (
                                                        <span className="ml-2 text-sm font-normal text-blue-600">
                                                            ({formData.selectedServiceDates.length} selected)
                                                        </span>
                                                    )}
                                                </h5>
                                                {duplicateChecking && (
                                                    <div className="flex items-center gap-1 text-xs text-blue-600">
                                                        <Loader2 className="h-3 w-3 animate-spin" />
                                                        Checking...
                                                    </div>
                                                )}
                                            </div>

                                            {/* Duplicate Trek Warning */}
                                            {duplicateWarning && (
                                                <Alert className="mb-4 border-red-200 bg-red-50">
                                                    <AlertTriangle className="h-4 w-4 text-red-600" />
                                                    <AlertDescription className="text-red-800">
                                                        <div className="space-y-2">
                                                            <p className="font-semibold">
                                                                ⚠️ Duplicate Trek Warning: You already have a trek for this destination with overlapping dates!
                                                            </p>
                                                            <p className="text-sm">
                                                                <strong>Existing Trek:</strong> {duplicateWarning.duplicateInfo?.trekTitle || 'Unknown'}
                                                            </p>
                                                            <p className="text-sm">
                                                                <strong>Conflicting Dates:</strong> {duplicateWarning.duplicateInfo?.newStartDate} to {duplicateWarning.duplicateInfo?.newEndDate}
                                                            </p>
                                                            <p className="text-xs bg-red-100 p-2 rounded border border-red-200">
                                                                <strong>Action Required:</strong> Choose different dates or modify your existing trek to avoid conflicts.
                                                            </p>
                                                        </div>
                                                    </AlertDescription>
                                                </Alert>
                                            )}

                                            {formData.selectedServiceDates?.length > 0 && (
                                                <div className="mb-3 p-2 bg-blue-100 border border-blue-200 rounded-md">
                                                    <p className="text-xs text-blue-700">
                                                        ℹ️ <strong>Note:</strong> These {formData.selectedServiceDates.length} dates are automatically selected for your trek creation.
                                                    </p>
                                                </div>
                                            )}

                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                {getNextOccurrences(formData.selectedServiceDays).slice(0, 5).map((date, index) => {
                                                    // Day-0 travel logic: date is customer departure (Day-0)
                                                    // For 5D trek: depart on selected date, trek starts next day, returns on Day 5
                                                    const customerDepartureDate = date; // Selected date = Day-0 (departure)
                                                    const trekStartDate = addDaysIST(date, 1); // Day 1 = departure + 1 day
                                                    const trekEndDate = addDaysIST(date, parseInt(formData.duration_days)); // Day 5 = departure + 5 days
                                                    const startDate = format(customerDepartureDate, 'dd MMM yyyy'); // Show departure date
                                                    const trekStartDateFormatted = format(trekStartDate, 'dd MMM yyyy');
                                                    const endDate = format(trekEndDate, 'dd MMM yyyy');
                                                    const duration = `${parseInt(formData.duration_days)} day${parseInt(formData.duration_days) > 1 ? 's' : ''}`;

                                                    return (
                                                        <div
                                                            key={index}
                                                            className="bg-gradient-to-r from-blue-100 to-indigo-100 p-3 rounded-lg border border-blue-200"
                                                        >
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <p className="font-medium text-gray-800">
                                                                        🚌 {startDate} <span className="text-xs text-gray-500">(Departure)</span>
                                                                    </p>
                                                                    <p className="text-sm text-gray-600">
                                                                        🏔️ {trekStartDateFormatted} <span className="text-xs text-gray-500">(Trek Start)</span>
                                                                    </p>
                                                                    <p className="text-sm text-gray-600">
                                                                        🏠 {endDate} <span className="text-xs text-gray-500">(Return)</span>
                                                                    </p>
                                                                    <p className="text-xs text-blue-700">
                                                                        {duration} trek + 1 travel day
                                                                    </p>
                                                                </div>
                                                                <Badge className="bg-green-100 text-green-800 text-xs">
                                                                    Available
                                                                </Badge>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-3">
                                                * Showing first 5 upcoming slots from your selected operating days (15+ days from today).
                                                Use the calendar to select specific dates.
                                            </p>
                                        </div>
                                    )}


                                {/* Auto-Reserved Upcoming Slots (when toggle is ON) */}
                                {formData.selectedServiceDays?.length > 0 &&
                                    formData.duration_days > 0 &&
                                    formData.autoSelectWeekendsEnabled && (
                                        <div className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50 rounded-lg p-4">
                                            {(() => {
                                                // Show only manually selected dates, not auto-generated slots
                                                const manuallySelectedSlots = (formData.selectedServiceDates || []).map(dateStr => {
                                                    const departureDate = toISTDate(dateStr);
                                                    const trekEndDate = addDaysIST(departureDate, parseInt(formData.duration_days) || 1);

                                                    return {
                                                        startDate: format(departureDate, 'dd MMM yyyy'),
                                                        endDate: format(trekEndDate, 'dd MMM yyyy'),
                                                        duration: `${parseInt(formData.duration_days) || 1} day${(parseInt(formData.duration_days) || 1) > 1 ? 's' : ''}`,
                                                        dayName: 'manual',
                                                        isManual: true
                                                    };
                                                });

                                                const upcomingSlots = manuallySelectedSlots;

                                                return (
                                                    <>
                                                        <div className="flex items-center gap-2 mb-3">
                                                            <Calendar className="h-4 w-4 text-orange-600" />
                                                            <h5 className="text-base font-semibold">
                                                                Selected Service Slots
                                                                {formData.selectedServiceDates?.length > 0 && (
                                                                    <span className="ml-2 text-sm font-normal text-orange-600">
                                                                        ({formData.selectedServiceDates.length} slots)
                                                                    </span>
                                                                )}
                                                            </h5>
                                                            {duplicateChecking && (
                                                                <div className="flex items-center gap-1 text-xs text-orange-600">
                                                                    <Loader2 className="h-3 w-3 animate-spin" />
                                                                    Checking...
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Duplicate Trek Warning */}
                                                        {duplicateWarning && (
                                                            <Alert className="mb-4 border-red-200 bg-red-50">
                                                                <AlertTriangle className="h-4 w-4 text-red-600" />
                                                                <AlertDescription className="text-red-800">
                                                                    <div className="space-y-2">
                                                                        <p className="font-semibold">
                                                                            ⚠️ Duplicate Trek Warning: You already have a trek for this destination with overlapping dates!
                                                                        </p>
                                                                        <p className="text-sm">
                                                                            <strong>Existing Trek:</strong> {duplicateWarning.duplicateInfo?.trekTitle || 'Unknown'}
                                                                        </p>
                                                                        <p className="text-sm">
                                                                            <strong>Conflicting Dates:</strong> {duplicateWarning.duplicateInfo?.newStartDate} to {duplicateWarning.duplicateInfo?.newEndDate}
                                                                        </p>
                                                                        <p className="text-xs bg-red-100 p-2 rounded border border-red-200">
                                                                            <strong>Action Required:</strong> Choose different dates or modify your existing trek to avoid conflicts.
                                                                        </p>
                                                                    </div>
                                                                </AlertDescription>
                                                            </Alert>
                                                        )}
                                                        {/* selected service slots */}
                                                        {upcomingSlots.length > 0 ? (
                                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                                {upcomingSlots.map((slot, index) => (
                                                                    <div
                                                                        key={index}
                                                                        className="bg-gradient-to-r from-orange-100 to-amber-100 p-3 rounded-lg border border-orange-200"
                                                                    >
                                                                        <div className="flex items-center justify-between">
                                                                            <div>
                                                                                <p className="font-medium text-gray-800">
                                                                                    🚌 {slot.startDate} <span className="text-xs text-gray-500">(Departure)</span>
                                                                                </p>
                                                                                <p className="text-sm text-gray-600">
                                                                                    🏠 {slot.endDate} <span className="text-xs text-gray-500">(Return)</span>
                                                                                </p>
                                                                                <p className="text-xs text-orange-700">
                                                                                    {slot.duration} trek + 1 travel day
                                                                                </p>
                                                                            </div>
                                                                            <Badge className={`text-xs ${formData.autoSelectWeekendsEnabled
                                                                                    ? 'bg-blue-100 text-blue-800'
                                                                                    : 'bg-green-100 text-green-800'
                                                                                }`}>
                                                                                {formData.autoSelectWeekendsEnabled ? 'Selected' : 'Available'}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="text-center py-8 text-gray-500">
                                                                <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                                                <p className="text-sm">No dates selected yet</p>
                                                                <p className="text-xs mt-1">Use the calendar view to select your trek dates</p>
                                                            </div>
                                                        )}
                                                        <p className="text-xs text-gray-500 mt-3">
                                                            * Shows only your manually selected dates from the calendar view.
                                                        </p>
                                                    </>
                                                );
                                            })()}
                                        </div>
                                    )}
                            </>
                        ) : (
                            // Calendar View for Date Override
                            <div className="space-y-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800">
                                            Calendar Override - {selectedYear}
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            {calendarSelectedDates?.length || 0} dates selected • Click dates to toggle on/off
                                        </p>
                                        <Alert className="mt-2 border-blue-200 bg-blue-50">
                                            <AlertCircle className="h-4 w-4 text-blue-600" />
                                            <AlertDescription className="text-blue-800 text-xs">
                                                <strong>Important:</strong> Select only <strong>departure dates</strong> (Day-0). 
                                                Each selected date will create a separate batch. 
                                                Avoid selecting consecutive days unless you want multiple departures.
                                            </AlertDescription>
                                        </Alert>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => {
                                                setShowCalendarView(false);
                                                updateField('autoSelectWeekendsEnabled', false); // Toggle back to OFF
                                                // Clear calendar selection
                                                setCalendarSelectedDates([]);
                                                // The useEffect will handle clearing dates when switch is OFF
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                        <Button
                                            type="button"
                                            className="bg-green-600 hover:bg-green-700"
                                            onClick={() => {
                                                // Save calendar selection to form data
                                                updateField('selectedServiceDates', calendarSelectedDates);
                                                setShowCalendarView(false);
                                            }}
                                        >
                                            Save Selected Dates
                                        </Button>
                                    </div>
                                </div>

                                {/* Year Navigation */}
                                <div className="flex items-center justify-center gap-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedYear(prev => prev - 1)}
                                    >
                                        ← {selectedYear - 1}
                                    </Button>
                                    <Badge className="bg-blue-100 text-blue-800 px-4 py-2 text-base font-semibold">
                                        {selectedYear}
                                    </Badge>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setSelectedYear(prev => prev + 1)}
                                    >
                                        {selectedYear + 1} →
                                    </Button>
                                </div>

                                {/* Calendar Grid */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {Array.from({ length: 12 }, (_, monthIndex) => (
                                        <div
                                            key={monthIndex}
                                            className="bg-white border border-gray-200 rounded-lg p-3"
                                        >
                                            <h4 className="text-sm font-semibold text-gray-700 mb-2 text-center">
                                                {format(new Date(selectedYear, monthIndex, 1), 'MMMM yyyy')}
                                            </h4>
                                            <div className="grid grid-cols-7 gap-1">
                                                {/* Day headers */}
                                                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                                                    <div key={i} className="text-xs text-gray-500 text-center py-1 font-medium">
                                                        {day}
                                                    </div>
                                                ))}

                                                {/* Calendar days */}
                                                {(() => {
                                                    const startOfMonth = new Date(selectedYear, monthIndex, 1);
                                                    const endOfMonth = new Date(selectedYear, monthIndex + 1, 0);
                                                    const startDay = getDay(startOfMonth);
                                                    const daysInMonth = endOfMonth.getDate();

                                                    const days = [];

                                                    // Empty cells for days before month starts
                                                    for (let i = 0; i < startDay; i++) {
                                                        days.push(<div key={`empty-${i}`} className="h-6"></div>);
                                                    }

                                                    // Days of the month
                                                    for (let day = 1; day <= daysInMonth; day++) {
                                                        const date = new Date(selectedYear, monthIndex, day);
                                                        const dayOfWeek = getDay(date);
                                                        // Convert selected service days to day numbers for highlighting
                                                        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
                                                        const selectedDayNumbers = (formData.selectedServiceDays || []).map(day =>
                                                            dayNames.indexOf(day.toLowerCase())
                                                        ).filter(num => num !== -1);
                                                        const isSelectedServiceDay = selectedDayNumbers.includes(dayOfWeek);
                                                        // FIXED: Calendar now fetches and displays dates starting 15 days from today for a full month (30 days)
                                                        const today = getCurrentISTDate();
                                                        const minimumDate = addDaysIST(today, 15); // 15 days from today
                                                        const maximumDate = addDaysIST(minimumDate, 30); // 30 days from minimum date (full month window)
                                                        const isPast = date < minimumDate || date > maximumDate; // Block dates before 15 days OR after the full month window
                                                        // Optimized date selection check - USE CALENDAR STATE
                                                        const dateStr = formatISTDate(date);
                                                        const selectedDatesSet = new Set(calendarSelectedDates || []);
                                                        const isSelected = selectedDatesSet.has(dateStr);
                                                        const isAutoGenerated = formData.autoSelectWeekendsEnabled && isSelected;
                                                        // Block if past/out-of-range OR if it's not a selected service day
                                                        const isBlocked = isPast || !isSelectedServiceDay;

                                                        days.push(
                                                            <button
                                                                key={day}
                                                                type="button"
                                                                disabled={isBlocked}
                                                                className={`h-6 w-6 text-xs rounded-full flex items-center justify-center transition-all duration-200 ${
                                                                    isSelected && !isBlocked
                                                                        ? 'bg-blue-600 text-white font-bold shadow-md hover:bg-blue-700'
                                                                        : !isBlocked
                                                                            ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-medium'
                                                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                                                } ${isAutoGenerated && !isBlocked ? 'ring-2 ring-blue-400' : ''}`}
                                                                onClick={() => {
                                                                    if (isBlocked) return;
                                                                    handleCalendarDateClick(date, isSelected);
                                                                }}
                                                            >
                                                                {day}
                                                            </button>
                                                        );
                                                    }

                                                    return days;
                                                })()}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
    );
};

export default DatesPricingSection;