import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Settings, BarChart3, ShieldAlert, Menu, UserCircle } from 'lucide-react';
import Dashboard from './Badge/Dashboard';
import BadgeMaster from './Badge/BadgeMaster';
import UsageTracking from './Badge/UsageTracking';
import AuditLogTab from './Badge/AuditLogTab';
import BadgeModal from './Badge/BadgeModal';
import BadgeDetailView from './Badge/BadgeDetailView';
import { Badge } from '../../Type/BadgeTypes';
import { useBadges } from './hooks/useBadges';
import { useAuditLogs } from './hooks/useAuditLogs';
import { BadgeService } from '../../lib/badgeService';
import { useSearchParams } from 'react-router-dom';

type TabType = 'DASHBOARD' | 'BADGE_MASTER' | 'USAGE' | 'AUDIT';

const AdminBadge: React.FC = () => {
    const [searchParams] = useSearchParams();
    const currentId = searchParams.get('id');

  const {
    badges,
    loading: badgesLoading,
    error: badgesError,
    createBadge,
    updateBadge,
    toggleBadgeStatus,
    deleteBadge
  } = useBadges();

  const {
    auditLogs,
    loading: logsLoading,
    error: logsError
  } = useAuditLogs();

  // UI State
  const [activeTab, setActiveTab] = useState<TabType>('DASHBOARD');
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState<Badge | undefined>(undefined);
  const [viewingBadge, setViewingBadge] = useState<Badge | null>(null);
  const isTabType = (value: string): value is TabType => { return ['DASHBOARD', 'BADGE_MASTER', 'USAGE', 'AUDIT'].includes(value); };
  useEffect(() => {
    (currentId && isTabType(currentId)) ? setActiveTab(currentId) :  setActiveTab('DASHBOARD');
  }, [currentId]);

  const handleSaveBadge = async (formData: any) => {
    try {
      const timestamp = new Date().toISOString();
      const badgeData = {
        ...formData,
        createdAt: timestamp,
        createdById: '#88219',
        creatorName: 'Admin Agent',
        usageCount: { gold: 0, platinum: 0 },
        history: []
      };

      // Validate badge data
      const validation = BadgeService.validateBadge(badgeData);
      if (!validation.valid) {
        alert(`Validation failed:\n${validation.errors.join('\n')}`);
        return;
      }

      if (selectedBadge) {
        // Update existing badge
        await updateBadge(selectedBadge.id, {
          ...formData,
          lastActionAt: timestamp,
          lastActionBy: 'Admin Agent',
          lastActionById: '#88219'
        });
      } else {
        // Create new badge
        await createBadge(badgeData);
      }

      setModalOpen(false);
      setSelectedBadge(undefined);
    } catch (error) {
      console.error('Failed to save badge:', error);
      alert(error instanceof Error ? error.message : 'Failed to save badge. Please try again.');
    }
  };

  const handleToggleStatus = async (badgeId: string) => {
    const badge = badges.find((b:any) => b.id === badgeId);
    if (!badge) return;

    const action = badge.status === 'ACTIVE' ? 'DEACTIVATE' : 'ACTIVATE';
    if (window.confirm(`CONFIRM: Do you want to ${action} the module "${badge.name}"?`)) {
      try {
        await toggleBadgeStatus(badgeId);
      } catch (error) {
        console.error('Failed to toggle status:', error);
        alert(error instanceof Error ? error.message : 'Failed to update badge status. Please try again.');
      }
    }
  };

  const handleDeleteBadge = async (badgeId: string) => {
    const badge = badges.find((b:any) => b.id === badgeId);
    if (!badge) return;

    if (window.confirm(`WARNING: Permanent termination of module "${badge.name}" requested. This action moves the record to terminal archives. Proceed?`)) {
      try {
        await deleteBadge(badgeId);
      } catch (error) {
        console.error('Failed to delete badge:', error);
        alert(error instanceof Error ? error.message : 'Failed to delete badge. Please try again.');
      }
    }
  };

  const handleCreateClick = () => {
    setSelectedBadge(undefined);
    setModalOpen(true);
  };

  const handleEditClick = (badge: Badge) => {
    setSelectedBadge(badge);
    setModalOpen(true);
  };

  const handleViewClick = (badge: Badge) => {
    setViewingBadge(badge);
  };

  // Show loading state
  if (badgesLoading || logsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 font-bold">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Main Content */}
      <main className={`flex-1 transition-all duration-300`}>
        <div className="p-10 max-w-screen-2xl mx-auto pt-16">
          {activeTab === 'DASHBOARD' && (
            <Dashboard
              badges={badges}
              onBadgeClick={() => setActiveTab('USAGE')}
            />
          )}
          
          {activeTab === 'BADGE_MASTER' && !viewingBadge && (
            <BadgeMaster
              badges={badges}
              onCreateClick={handleCreateClick}
              onViewClick={handleViewClick}
              onEditClick={handleEditClick}
              onStatusToggle={handleToggleStatus}
              onDelete={handleDeleteBadge}
            />
          )}

          {activeTab === 'BADGE_MASTER' && viewingBadge && (
            <BadgeDetailView
              badge={viewingBadge}
              onBack={() => setViewingBadge(null)}
            />
          )}
          
          {activeTab === 'USAGE' && (
            <UsageTracking badges={badges} />
          )}
          
          {activeTab === 'AUDIT' && (
            <AuditLogTab logs={auditLogs} />
          )}
        </div>
      </main>

      {/* Badge Modal */}
      {isModalOpen && (
        <BadgeModal
          onClose={() => {
            setModalOpen(false);
            setSelectedBadge(undefined);
          }}
          onSave={handleSaveBadge}
          initialData={selectedBadge}
        />
      )}
    </div>
  );
};

export default AdminBadge;
