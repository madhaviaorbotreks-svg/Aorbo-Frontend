import React from 'react';
import { safeFormatDate } from '../../utils/dateUtils';

/**
 * Safe Date Component
 * Renders dates safely without throwing "Invalid time value" errors
 */
const SafeDate = ({ 
    date, 
    format = 'date', 
    fallback = 'N/A',
    className = '',
    style = {},
    ...props 
}) => {
    const formattedDate = safeFormatDate(date, format, fallback);
    
    return (
        <span 
            className={className} 
            style={style}
            title={date ? `Raw value: ${date}` : 'No date provided'}
            {...props}
        >
            {formattedDate}
        </span>
    );
};

export default SafeDate;