/**
 * Global Date Constructor Fix
 * Patches the native Date constructor to handle invalid date values gracefully
 */

// Store the original Date constructor
const OriginalDate = window.Date;

// Create a safe Date constructor
function SafeDate(...args) {
    // If called as a function (not constructor), return current date string
    if (new.target === undefined) {
        return new OriginalDate().toString();
    }
    
    // Handle no arguments - return current date
    if (args.length === 0) {
        return new OriginalDate();
    }
    
    // Handle single argument (most common case)
    if (args.length === 1) {
        const value = args[0];
        
        // Handle null, undefined, empty string, or invalid date strings
        if (value === null || value === undefined || value === '' || 
            value === '0000-00-00' || value === '0000-00-00 00:00:00') {
            console.warn('Invalid date value detected, using current date:', value);
            return new OriginalDate();
        }
        
        // Try to create the date
        try {
            const date = new OriginalDate(value);
            
            // Check if the date is valid
            if (isNaN(date.getTime())) {
                console.warn('Invalid date value detected, using current date:', value);
                return new OriginalDate();
            }
            
            return date;
        } catch (error) {
            console.warn('Error creating date, using current date:', value, error);
            return new OriginalDate();
        }
    }
    
    // Handle multiple arguments (year, month, day, etc.)
    try {
        return new OriginalDate(...args);
    } catch (error) {
        console.warn('Error creating date with multiple args, using current date:', args, error);
        return new OriginalDate();
    }
}

// Copy all static methods and properties from original Date
Object.setPrototypeOf(SafeDate, OriginalDate);
SafeDate.prototype = OriginalDate.prototype;

// Copy static methods
Object.getOwnPropertyNames(OriginalDate).forEach(name => {
    if (name !== 'length' && name !== 'name' && name !== 'prototype') {
        SafeDate[name] = OriginalDate[name];
    }
});

// Replace the global Date constructor
window.Date = SafeDate;

// Also replace it in the global scope for modules
if (typeof global !== 'undefined') {
    global.Date = SafeDate;
}

console.log('Global Date constructor patched for safe date handling');

export default SafeDate;