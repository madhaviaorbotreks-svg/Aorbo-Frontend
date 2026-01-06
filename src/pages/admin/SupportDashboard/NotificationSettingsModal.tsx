
import React from 'react';
import { NotificationSettings } from '../../../Type/SupportDashboardTypes';
import { XIcon } from './icons';

interface NotificationSettingsModalProps {
  settings: NotificationSettings;
  onSettingsChange: (settings: NotificationSettings) => void;
  onClose: () => void;
}

const ToggleSwitch: React.FC<{
  label: string;
  description: string;
  enabled: boolean;
  onChange: () => void;
}> = ({ label, description, enabled, onChange }) => (
  <div className="py-4 sm:grid sm:grid-cols-3 sm:gap-4 sm:py-5">
    <div className="text-sm font-medium text-slate-600 sm:col-span-2">
      <p className="font-semibold text-slate-800">{label}</p>
      <p className="text-slate-500">{description}</p>
    </div>
    <div className="flex items-center mt-2 sm:mt-0 sm:justify-end">
      <button
        type="button"
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
          enabled ? 'bg-primary' : 'bg-slate-200'
        }`}
        role="switch"
        aria-checked={enabled}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
            enabled ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  </div>
);

const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({ settings, onSettingsChange, onClose }) => {
  const handleToggle = (key: keyof NotificationSettings) => {
    onSettingsChange({
      ...settings,
      [key]: !settings[key],
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" aria-modal="true" role="dialog">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-slate-800">Notification Settings</h2>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6">
            <div className="divide-y divide-slate-200">
                <ToggleSwitch
                    label="SLA Warning"
                    description="Get notified when a ticket is approaching its SLA deadline."
                    enabled={settings.slaWarning}
                    onChange={() => handleToggle('slaWarning')}
                />
                <ToggleSwitch
                    label="SLA Breach"
                    description="Get notified when a ticket has breached its SLA."
                    enabled={settings.slaBreach}
                    onChange={() => handleToggle('slaBreach')}
                />
                <ToggleSwitch
                    label="Ticket Escalation"
                    description="Get notified when a ticket is escalated to you (Team Heads only)."
                    enabled={settings.escalation}
                    onChange={() => handleToggle('escalation')}
                />
                <ToggleSwitch
                    label="New Assignment"
                    description="Get notified when a new ticket is assigned to you."
                    enabled={settings.newAssignment}
                    onChange={() => handleToggle('newAssignment')}
                />
                <ToggleSwitch
                    label="Ticket Resolved"
                    description="Get notified when a ticket in your team is resolved (Team Heads only)."
                    enabled={settings.ticketResolved}
                    onChange={() => handleToggle('ticketResolved')}
                />
            </div>
        </div>

        <div className="flex justify-end items-center p-4 border-t bg-slate-50 rounded-b-lg">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-hover"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettingsModal;