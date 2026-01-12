
import React from 'react';

const createIcon = (path: React.ReactNode) => ({ title, ...props }: React.SVGProps<SVGSVGElement> & { title?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}>
        {title && <title>{title}</title>}
        {path}
    </svg>
);

export const StarIcon = createIcon(<path fillRule="evenodd" d="M10 2.5l2.295 4.654 5.105.742-3.7 3.606.87 5.088L10 14.25l-4.57 2.33.87-5.088-3.7-3.606 5.105-.742L10 2.5z" clipRule="evenodd" />);
export const ShieldCheckIcon = createIcon(<path fillRule="evenodd" d="M9.99 2.023c.483 0 .953.112 1.385.323l.08.041 5.16 2.58A2 2 0 0118 6.643V10c0 4.142-3.582 7.5-8 7.5S2 14.142 2 10V6.643a2 2 0 011.375-1.676l5.16-2.58.08-.04A2.5 2.5 0 019.99 2.023zm.01 1.477a.5.5 0 00-.276.065l-5.16 2.58a.5.5 0 00-.344.42v3.792c0 3.31 3.134 6 7 6s7-2.69 7-6V6.643a.5.5 0 00-.344-.42l-5.16-2.58a.5.5 0 00-.276-.065zM13.414 8.586a1 1 0 010 1.414l-3 3a1 1 0 01-1.414 0l-1.5-1.5a1 1 0 111.414-1.414L9.5 11.086l2.5-2.5a1 1 0 011.414 0z" clipRule="evenodd" />);
export const EditIcon = createIcon(<path d="M13.586 3.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0l-3-3a2 2 0 112.828-2.828L10 5.172l3.586-1.586zM8 11a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />);
export const BanIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 6.176a6.5 6.5 0 018.492 8.492L6.176 4.332a6.5 6.5 0 010 1.844z" clipRule="evenodd" />);
export const PauseIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1zm4 0a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />);
export const ArrowLeftIcon = createIcon(<path fillRule="evenodd" d="M7.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L5.414 9H15a1 1 0 110 2H5.414l2.293 2.293a1 1 0 010 1.414z" clipRule="evenodd" />);
export const MapPinIcon = createIcon(<path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />);
export const UsersIcon = createIcon(<path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0010 9c-1.55 0-2.958.68-3.998 1.758A6.97 6.97 0 004.5 16c0 .34.024.673.07 1H4a2 2 0 00-2 2v1a1 1 0 001 1h14a1 1 0 001-1v-1a2 2 0 00-2-2h-1.07z" />);
export const TrendingUpIcon = createIcon(<path fillRule="evenodd" d="M12 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zM4 12a1 1 0 001 1h2a1 1 0 100-2H5a1 1 0 00-1 1zm11-5a1 1 0 100 2h2a1 1 0 100-2h-2z" clipRule="evenodd" />);
export const SearchIcon = createIcon(<path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />);
export const CalendarIcon = createIcon(<path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zM4 8h12v8H4V8z" clipRule="evenodd" />);
export const CheckCircleIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />);
export const ClockIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />);
export const XCircleIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />);
export const ArrowRightIcon = createIcon(<path fillRule="evenodd" d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H5a1 1 0 110-2h9.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />);
export const TrendingDownIcon = createIcon(<path fillRule="evenodd" d="M12 17a1 1 0 001-1V4a1 1 0 10-2 0v12a1 1 0 001 1zM4 8a1 1 0 001 1h2a1 1 0 100-2H5a1 1 0 00-1 1zm11-5a1 1 0 100 2h2a1 1 0 100-2h-2z" clipRule="evenodd" />);
export const AlertTriangleIcon = createIcon(<path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 3.001-1.742 3.001H4.42c-1.53 0-2.493-1.667-1.743-3.001l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />);
export const ListIcon = createIcon(<path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h6a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />);
export const WalletIcon = createIcon(<path fillRule="evenodd" d="M18 8a6 6 0 01-6 6H8a6 6 0 01-6-6V6a2 2 0 012-2h12a2 2 0 012 2v2zM4 8a4 4 0 014-4h8a4 4 0 014 4v2H4V8zm2 6a2 2 0 100 4h8a2 2 0 100-4H6z" clipRule="evenodd" />);
export const ArrowUpIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-11.293a1 1 0 00-1.414 0l-3 3a1 1 0 001.414 1.414L9 9.414V14a1 1 0 102 0V9.414l1.293 1.293a1 1 0 001.414-1.414l-3-3z" clipRule="evenodd" />);
export const ArrowDownIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.293 9.293a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 12.414V6a1 1 0 112 0v6.414l-1.293-1.293a1 1 0 01-1.414-1.414l3 3z" clipRule="evenodd" />);
export const LifeBuoyIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM6 10a4 4 0 118 0 4 4 0 01-8 0z" clipRule="evenodd" />);
export const TagIcon = createIcon(<path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7a1 1 0 011.414-1.414L10 15.586l6.293-6.293a1 1 0 011.414 0zM10 2a1 1 0 011 1v10a1 1 0 11-2 0V3a1 1 0 011-1z" clipRule="evenodd" />);
export const BellIcon = createIcon(<path fillRule="evenodd" d="M10 2a6 6 0 00-6 6v3.586l-1.707 1.707A1 1 0 003 15h14a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM8 16a2 2 0 104 0H8z" clipRule="evenodd" />);
export const TicketIcon = createIcon(<path fillRule="evenodd" d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a1 1 0 110 2v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a1 1 0 110-2V6zm4 2a1 1 0 100-2 1 1 0 000 2zm8-1a1 1 0 11-2 0 1 1 0 012 0zM6 11a1 1 0-3 3 0 01-3-3H2a5 5 0 0010 0h-1a3 3 0 01-3 3z" clipRule="evenodd" />);
export const MountainIcon = createIcon(<path fillRule="evenodd" d="M10 2a1 1 0 01.832.555l7 13A1 1 0 0117 17H3a1 1 0 01-.832-1.445l7-13A1 1 0 0110 2z" clipRule="evenodd" />);
export const ChevronLeftIcon = createIcon(<path fillRule="evenodd" d="M12.707 14.707a1 1 0 010-1.414L9.414 10l3.293-3.293a1 1 0 00-1.414-1.414l-4 4a1 1 0 000 1.414l4 4a1 1 0 001.414 0z" clipRule="evenodd"/>);
export const ChevronRightIcon = createIcon(<path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />);
export const HomeIcon = createIcon(<path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />);
export const DownloadIcon = createIcon(<path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />);
export const GlobeIcon = createIcon(<path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM10 2a8 8 0 100 16 8 8 0 000-16zm0 14a6 6 0 110-12 6 6 0 010 12zM4.332 6.176a6.5 6.5 0 0111.336 0M4.332 13.824a6.5 6.5 0 0011.336 0" clipRule="evenodd" />);
export const FileTextIcon = createIcon(<path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />);
export const RefreshIcon = createIcon(<path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />);
export const UploadIcon = createIcon(<path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />);
export const FileIcon = createIcon(<path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />);
export const EyeIcon = createIcon(
  <>
    <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
    <path
      fillRule="evenodd"
      d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z"
      clipRule="evenodd"
    />
  </>
);
