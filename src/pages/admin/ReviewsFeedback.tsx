import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useSearchParams } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Users, Shield, Bell, FileText } from 'lucide-react';
import DashboardStats from './ReviewsFeedback/DashboardStats';
import ReviewList from './ReviewsFeedback/ReviewList';
import VendorList from './ReviewsFeedback/VendorList';
import { MOCK_REVIEWS } from './ReviewsFeedback/constants';
import AuditLogs from './ReviewsFeedback/AuditLogs';
import { Review } from '../../Type/ReviewTypes';

// 🟢 BACKEND API
import { fetchReviews } from '../../lib/ReviewsFeedbackapi';

const AdminReviewsFeedback = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const currentId = searchParams.get('id');
console.log(currentId);

  /* ---------- DATA FETCH ---------- */
  // useEffect(() => {
  //   fetchReviews()
  //     .then((data) => {
  //       setReviews(data);
  //     })
  //     .catch((error) => {
  //       console.error('Failed to load reviews:', error);
  //     })
  //     .finally(() => {
  //       setLoading(false);
  //     });
  // }, []);
    useEffect(() => {
    setTimeout(() => {
        setReviews(MOCK_REVIEWS);
        setLoading(false);
    }, 800);
  }, []);

  /* ---------- LOADER ---------- */
  if (loading) {
    return (
      <div className="h-full w-full bg-white flex items-center justify-center flex-col gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-mono animate-pulse">
          Loading Reviews & Feedback...
        </p>
      </div>
    );
  }

  /* ---------- RENDER CONTENT BASED ON ID ---------- */
  const renderContent = () => {
    switch (currentId) {
      case 'overview':
        return <DashboardStats reviews={reviews} setReviews={setReviews} />;
      case 'reviews':
        return <ReviewList reviews={reviews} setReviews={setReviews} />;
      case 'vendors':
        return <VendorList reviews={reviews} />;
      case 'audit-logs':
        return <AuditLogs reviews={reviews} />;
      default:
        return <DashboardStats reviews={reviews} setReviews={setReviews} />;
    }
  };

  /* ---------- UI ---------- */
  return (
    <div className="h-full bg-slate-50 overflow-auto p-6">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        {renderContent()}
      </div>
    </div>
  );
};

export default AdminReviewsFeedback;