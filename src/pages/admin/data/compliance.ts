
import { ActiveBooking } from '../../../../types';

export const activeBookings: ActiveBooking[] = [
  // --- YEARLY AUDIT: 2022 RECORDS (For trend analysis) ---
  { vendorId: 'VND001', tbrId: 'TBR-22-SEP-01', completedDate: '2022-09-10', basefare: 5500 },
  { vendorId: 'VND002', tbrId: 'TBR-22-OCT-01', completedDate: '2022-10-15', basefare: 13000 },
  { vendorId: 'VND001', tbrId: 'TBR-22-NOV-01', completedDate: '2022-11-05', basefare: 4800 },
  { vendorId: 'VND002', tbrId: 'TBR-22-NOV-02', completedDate: '2022-11-12', basefare: 12500 },
  { vendorId: 'VND003', tbrId: 'TBR-22-NOV-03', completedDate: '2022-11-20', basefare: 9200 },
  { vendorId: 'VND004', tbrId: 'TBR-22-NOV-04', completedDate: '2022-11-25', basefare: 15800 },
  { vendorId: 'VND005', tbrId: 'TBR-22-NOV-05', completedDate: '2022-11-28', basefare: 22000 },

  // --- HISTORICAL: SEPTEMBER 2023 ---
  { vendorId: 'VND001', tbrId: 'TBR-23-SEP-101', completedDate: '2023-09-02', basefare: 6200 },
  { vendorId: 'VND003', tbrId: 'TBR-23-SEP-102', completedDate: '2023-09-05', basefare: 9800 },
  { vendorId: 'VND005', tbrId: 'TBR-23-SEP-103', completedDate: '2023-09-10', basefare: 14500 },
  { vendorId: 'VND002', tbrId: 'TBR-23-SEP-104', completedDate: '2023-09-12', basefare: 21000 },
  { vendorId: 'VND004', tbrId: 'TBR-23-SEP-105', completedDate: '2023-09-15', basefare: 11200 },
  { vendorId: 'VND006', tbrId: 'TBR-23-SEP-106', completedDate: '2023-09-18', basefare: 17500 },
  { vendorId: 'VND008', tbrId: 'TBR-23-SEP-107', completedDate: '2023-09-20', basefare: 8900 },
  { vendorId: 'VND001', tbrId: 'TBR-23-SEP-108', completedDate: '2023-09-22', basefare: 5400 },
  { vendorId: 'VND002', tbrId: 'TBR-23-SEP-109', completedDate: '2023-09-25', basefare: 31000 },
  { vendorId: 'VND007', tbrId: 'TBR-23-SEP-110', completedDate: '2023-09-28', basefare: 12800 },

  // --- HISTORICAL: OCTOBER 2023 ---
  { vendorId: 'VND002', tbrId: 'TBR-23-OCT-201', completedDate: '2023-10-01', basefare: 15000 },
  { vendorId: 'VND004', tbrId: 'TBR-23-OCT-202', completedDate: '2023-10-04', basefare: 22000 },
  { vendorId: 'VND001', tbrId: 'TBR-23-OCT-203', completedDate: '2023-10-07', basefare: 4900 },
  { vendorId: 'VND006', tbrId: 'TBR-23-OCT-204', completedDate: '2023-10-10', basefare: 19200 },
  { vendorId: 'VND003', tbrId: 'TBR-23-OCT-205', completedDate: '2023-10-12', basefare: 8700 },
  { vendorId: 'VND005', tbrId: 'TBR-23-OCT-206', completedDate: '2023-10-15', basefare: 25600 },
  { vendorId: 'VND008', tbrId: 'TBR-23-OCT-207', completedDate: '2023-10-18', basefare: 11400 },
  { vendorId: 'VND007', tbrId: 'TBR-23-OCT-208', completedDate: '2023-10-21', basefare: 10200 },
  { vendorId: 'VND002', tbrId: 'TBR-23-OCT-209', completedDate: '2023-10-24', basefare: 28500 },
  { vendorId: 'VND001', tbrId: 'TBR-23-OCT-210', completedDate: '2023-10-26', basefare: 5100 },
  { vendorId: 'VND004', tbrId: 'TBR-23-OCT-211', completedDate: '2023-10-28', basefare: 16800 },
  { vendorId: 'VND003', tbrId: 'TBR-23-OCT-212', completedDate: '2023-10-31', basefare: 9400 },

  // --- TARGET AUDIT: NOVEMBER 2023 (EXACTLY 15 RECORDS) ---
  { vendorId: 'VND001', tbrId: 'TBR-23-NOV-101', completedDate: '2023-11-01', basefare: 5200 },
  { vendorId: 'VND002', tbrId: 'TBR-23-NOV-102', completedDate: '2023-11-02', basefare: 15400 },
  { vendorId: 'VND003', tbrId: 'TBR-23-NOV-103', completedDate: '2023-11-04', basefare: 8900 },
  { vendorId: 'VND004', tbrId: 'TBR-23-NOV-104', completedDate: '2023-11-05', basefare: 12500 },
  { vendorId: 'VND005', tbrId: 'TBR-23-NOV-105', completedDate: '2023-11-07', basefare: 21000 },
  { vendorId: 'VND006', tbrId: 'TBR-23-NOV-106', completedDate: '2023-11-08', basefare: 18000 },
  { vendorId: 'VND001', tbrId: 'TBR-23-NOV-107', completedDate: '2023-11-10', basefare: 4500 },
  { vendorId: 'VND002', tbrId: 'TBR-23-NOV-108', completedDate: '2023-11-12', basefare: 33000 },
  { vendorId: 'VND003', tbrId: 'TBR-23-NOV-109', completedDate: '2023-11-15', basefare: 9500 },
  { vendorId: 'VND004', tbrId: 'TBR-23-NOV-110', completedDate: '2023-11-17', basefare: 24500 },
  { vendorId: 'VND008', tbrId: 'TBR-23-NOV-111', completedDate: '2023-11-19', basefare: 11200 },
  { vendorId: 'VND007', tbrId: 'TBR-23-NOV-112', completedDate: '2023-11-21', basefare: 7800 },
  { vendorId: 'VND001', tbrId: 'TBR-23-NOV-113', completedDate: '2023-11-23', basefare: 19500 },
  { vendorId: 'VND005', tbrId: 'TBR-23-NOV-114', completedDate: '2023-11-25', basefare: 14000 },
  { vendorId: 'VND002', tbrId: 'TBR-23-NOV-115', completedDate: '2023-11-28', basefare: 28500 },

  // --- PROJECTIONS: DECEMBER 2023 ---
  { vendorId: 'VND001', tbrId: 'TBR-23-DEC-01', completedDate: '2023-12-05', basefare: 6500 },
  { vendorId: 'VND002', tbrId: 'TBR-23-DEC-02', completedDate: '2023-12-15', basefare: 14200 },
  { vendorId: 'VND003', tbrId: 'TBR-23-DEC-03', completedDate: '2023-12-20', basefare: 11000 },
  { vendorId: 'VND004', tbrId: 'TBR-23-DEC-04', completedDate: '2023-12-25', basefare: 13500 },
  { vendorId: 'VND005', tbrId: 'TBR-23-DEC-05', completedDate: '2023-12-30', basefare: 24000 },
];

export const vendorCompanyMap: { [key: string]: { name: string; gst: string } } = {
  'VND001': { name: 'Himalayan Adventures', gst: '27AAAAA0000A1Z5' },
  'VND002': { name: 'Peak Explorers', gst: '29BBBBB1111B2Z6' },
  'VND003': { name: 'Valley Trekkers', gst: '07CCCCC2222C3Z7' },
  'VND004': { name: 'Mountain Escapes', gst: '24DDDDD3333D4Z8' },
  'VND005': { name: 'Summit Seekers', gst: '36EEEEE4444E5Z9' },
  'VND006': { name: 'Trek & Trails', gst: '06FFFFF5555F6Z0' },
  'VND007': { name: 'EcoPaths India', gst: '19GGGGG6666G7Z1' },
  'VND008': { name: 'Highlands Co.', gst: '05HHHHH7777H8Z2' },
};
