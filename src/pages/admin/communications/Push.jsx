import { useState } from 'react';
import { Zap, FileText, BarChart2, Bell } from 'lucide-react';
import PushCampaigns from './push/PushCampaigns';
import PushTemplates from './push/PushTemplates';
import PushLogs from './push/PushLogs';
import PushCampaignEditor from './push/PushCampaignEditor';
import PushTemplateEditor from './push/PushTemplateEditor';

const TABS = [
    { id: 'campaigns', label: 'Campaigns', icon: Zap },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'logs', label: 'Notification Logs', icon: BarChart2 },
];

const AdminCommunicationPush = () => {
    const [activeTab, setActiveTab] = useState('campaigns');
    const [campaignEditor, setCampaignEditor] = useState({ open: false, campaign: null });
    const [templateEditor, setTemplateEditor] = useState({ open: false, template: null });
    const [refreshKey, setRefreshKey] = useState(0);

    const openCampaignEditor = (campaign) => setCampaignEditor({ open: true, campaign });
    const closeCampaignEditor = () => setCampaignEditor({ open: false, campaign: null });
    const handleCampaignSaved = () => { closeCampaignEditor(); setRefreshKey(k => k + 1); };

    const openTemplateEditor = (template) => setTemplateEditor({ open: true, template });
    const closeTemplateEditor = () => setTemplateEditor({ open: false, template: null });
    const handleTemplateSaved = () => { closeTemplateEditor(); setRefreshKey(k => k + 1); };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-100 rounded-2xl">
                    <Bell size={24} className="text-indigo-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-black text-slate-900">Push Notifications</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Manage campaigns, templates, and notification delivery logs</p>
                </div>
            </div>

            {/* Tab Bar */}
            <div className="flex bg-white border border-slate-200 rounded-2xl p-1.5 w-fit shadow-sm gap-1">
                {TABS.map(({ id, label, icon: Icon }) => (
                    <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[11px] font-black uppercase tracking-widest transition-all ${
                            activeTab === id
                                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                        }`}
                    >
                        <Icon size={14} />
                        {label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div key={refreshKey}>
                {activeTab === 'campaigns' && (
                    <PushCampaigns onEdit={openCampaignEditor} />
                )}
                {activeTab === 'templates' && (
                    <PushTemplates onEdit={openTemplateEditor} />
                )}
                {activeTab === 'logs' && (
                    <PushLogs />
                )}
            </div>

            {/* Modals */}
            {campaignEditor.open && (
                <PushCampaignEditor
                    campaign={campaignEditor.campaign}
                    onClose={closeCampaignEditor}
                    onSaved={handleCampaignSaved}
                />
            )}
            {templateEditor.open && (
                <PushTemplateEditor
                    template={templateEditor.template}
                    onClose={closeTemplateEditor}
                    onSaved={handleTemplateSaved}
                />
            )}
        </div>
    );
};

export default AdminCommunicationPush;
