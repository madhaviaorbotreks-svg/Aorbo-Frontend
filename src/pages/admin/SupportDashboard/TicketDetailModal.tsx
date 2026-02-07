
import React, { useState, useMemo, useEffect } from 'react';
import { Ticket, User, Role, Status, Comment, HistoryEvent, HistoryEventType } from '../../../Type/SupportDashboardTypes';
import Badge from './Badge';
import { XIcon, PlusCircleIcon, UserCircleIcon, PlayIcon, PencilIcon, ArrowUpCircleIcon, CheckCircleIcon, XCircleIcon, UserIcon, CogIcon } from './icons';
import { SLA_HOURS } from './constants';
import { formatDistanceToNow, format } from 'date-fns';
import { apiRole } from "./../../../lib/roleService";

interface TicketDetailModalProps {
  ticket: Ticket;
  user: User;
  users: User[];
  teamAgents: User[];
  onClose: () => void;
  onUpdateTicket: (ticket: Ticket) => void;
}

const getEventTypeStyles = (type: HistoryEventType) => {
    const iconClassName = "w-5 h-5";
    switch (type) {
        case HistoryEventType.CREATED:
            return { icon: <PlusCircleIcon className={`${iconClassName} text-blue-600`} />, bgColor: 'bg-blue-100' };
        case HistoryEventType.ASSIGNED:
            return { icon: <UserCircleIcon className={`${iconClassName} text-purple-600`} />, bgColor: 'bg-purple-100' };
        case HistoryEventType.STARTED:
            return { icon: <PlayIcon className={`${iconClassName} text-yellow-600`} />, bgColor: 'bg-yellow-100' };
        case HistoryEventType.COMMENT_ADDED:
            return { icon: <PencilIcon className={`${iconClassName} text-slate-600`} />, bgColor: 'bg-slate-100' };
        case HistoryEventType.STATUS_CHANGED:
            return { icon: <PencilIcon className={`${iconClassName} text-indigo-600`} />, bgColor: 'bg-indigo-100' };
        case HistoryEventType.ESCALATED:
            return { icon: <ArrowUpCircleIcon className={`${iconClassName} text-orange-600`} />, bgColor: 'bg-orange-100' };
        case HistoryEventType.RESOLVED:
            return { icon: <CheckCircleIcon className={`${iconClassName} text-green-600`} />, bgColor: 'bg-green-100' };
        case HistoryEventType.CLOSED:
            return { icon: <XCircleIcon className={`${iconClassName} text-gray-600`} />, bgColor: 'bg-gray-100' };
        default:
            return { icon: null, bgColor: 'bg-slate-100' };
    }
};

const TicketHistoryView: React.FC<{ ticket: Ticket; users: User[] }> = ({ ticket, users }) => {
    console.log("Ticket data:", ticket);
    console.log("Users data:", users);
    const allEventTypes = useMemo(() => Object.values(HistoryEventType), []);
    const [activeFilters, setActiveFilters] = useState<Set<HistoryEventType>>(new Set(allEventTypes));
    
    const getActorInfo = (actorId: number) => {
        if (actorId === 0) {
            return { name: 'System/Requester', Icon: CogIcon, color: 'text-slate-500' };
        }
        const user = users.find(u => u.id === actorId);
        if (user) {
            return { name: user.name, Icon: UserIcon, color: 'text-slate-500' };
        }
        return { name: 'Unknown User', Icon: UserIcon, color: 'text-red-500' };
    };

    const handleFilterChange = (eventType: HistoryEventType) => {
        setActiveFilters(prev => {
            const newFilters = new Set(prev);
            if (newFilters.has(eventType)) {
                newFilters.delete(eventType);
            } else {
                newFilters.add(eventType);
            }
            return newFilters;
        });
    };

    const filteredHistory = useMemo(() => {
        if (!ticket?.history || !Array.isArray(ticket.history)) {
            console.log("No history found or history is not an array");
            return [];
        }
        return ticket.history
            .filter(event => event && activeFilters.has(event?.type))
            .sort((a,b) => new Date(b?.timestamp).getTime() - new Date(a?.timestamp).getTime());
    }, [ticket?.history, activeFilters]);

    useEffect(() => {
        console.log("Filtered history:", filteredHistory);
    }, [filteredHistory]);

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 border-b">
                <h3 className="text-sm font-medium text-slate-600 mb-2">Filter Events:</h3>
                <div className="flex flex-wrap gap-2">
                    {allEventTypes.map(type => (
                        <button
                            key={type}
                            onClick={() => handleFilterChange(type)}
                            className={`px-3 py-1 text-xs font-medium rounded-full transition-colors ${
                                activeFilters.has(type)
                                    ? 'bg-primary text-white'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex-grow overflow-y-auto p-6">
                <div className="flow-root">
                    {Array.isArray(filteredHistory) && filteredHistory?.length > 0 ? (
                        <ul role="list" className="-mb-8">
                            {filteredHistory.map((event, eventIdx) => {
                                const { icon, bgColor } = getEventTypeStyles(event.type);
                                const actorInfo = getActorInfo(event.actorId);
                                return (
                                    <li key={event.id}>
                                        <div className="relative pb-8">
                                            {eventIdx !== filteredHistory.length - 1 ? (
                                            <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true" />
                                            ) : null}
                                            <div className="relative flex space-x-3 items-start">
                                                <div>
                                                    <span className={`h-8 w-8 rounded-full ${bgColor} flex items-center justify-center ring-4 ring-white`}>
                                                        {icon}
                                                    </span>
                                                </div>
                                                <div className="min-w-0 flex-1 pt-1.5">
                                                    <p className="text-sm text-slate-600">
                                                        {event.details}
                                                    </p>
                                                    <div className="mt-1 flex items-center gap-x-2 text-xs leading-5 text-slate-500">
                                                        <div className="flex items-center gap-1">
                                                            <actorInfo.Icon className={`w-4 h-4 ${actorInfo.color}`} />
                                                            <p className="whitespace-nowrap font-semibold">{actorInfo.name}</p>
                                                        </div>
                                                        <svg viewBox="0 0 2 2" className="h-0.5 w-0.5 fill-current"><circle cx={1} cy={1} r={1} /></svg>
                                                        <p className="whitespace-nowrap">
                                                            <time dateTime={event.timestamp}>{format(new Date(event.timestamp), "MMM d, yyyy, h:mm:ss a")}</time>
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className="text-center py-12 text-slate-500">
                            <p>No history events match the current filter.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const TicketDetailModal: React.FC<TicketDetailModalProps> = ({ ticket, user, users, teamAgents, onClose, onUpdateTicket }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');
  const [newComment, setNewComment] = useState('');
  const [comments, setComments] = useState({});
  const slaHours = SLA_HOURS[ticket.priority];
  const slaDeadline = ticket.startedAt ? new Date(new Date(ticket.startedAt).getTime() + slaHours * 60 * 60 * 1000) : null;
  useEffect(()=>{
    fetchComment();
  },[]);

  const fetchComment= async () => {
    try {
      const response = await apiRole.getTicket(ticket?.id, {});
      console.log(response);
      if (response?.success) {
        setComments(response?.data?.comments);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };
  const handleAddComment =async () => {
    if (newComment.trim() === '') return;
    try {
        const response = await apiRole.createComment(ticket?.id, { comment : newComment});
        if (response?.success) {
        // Add the new comment to the comments list
        const newCommentObj = {
            id: response.data?.id || Date.now(), // Use API response ID or generate one
            author: user.name,
            comment: newComment,
            createdAt: new Date().toISOString(),
        };
        setComments(prevComments => [newCommentObj, ...prevComments]);
        setNewComment('');
        }
    } catch (error) {
        console.error("Error adding comment:", error);
    }
  };
  
  const handleResolveTicket = () => {
      const now = new Date().toISOString();
       const resolveEvent: HistoryEvent = {
        id: ticket.history.length + 1,
        timestamp: now,
        type: HistoryEventType.RESOLVED,
        actorId: user.id,
        details: `Ticket marked as Resolved by ${user.name}.`,
      };
      onUpdateTicket({
          ...ticket,
          status: Status.Resolved,
          history: [...ticket.history, resolveEvent],
          lastUpdatedAt: now
      });
      onClose();
  };
  
  const canTakeAction = ticket.status !== Status.Resolved && ticket.status !== Status.Closed;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold text-slate-800">Ticket Details: {ticket.id}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800"><XIcon className="h-6 w-6" /></button>
        </div>

        <div className="border-b border-slate-200 px-6">
            <nav className="-mb-px flex space-x-6">
                <button 
                    onClick={() => setActiveTab('details')}
                    className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'details' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                >Details</button>
                <button 
                    onClick={() => setActiveTab('history')}
                    className={`py-3 px-1 border-b-2 font-medium text-sm ${activeTab === 'history' ? 'border-primary text-primary' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`}
                >History</button>
            </nav>
        </div>
        
        {activeTab === 'details' && (
            <>
                <div className="flex-grow overflow-y-auto p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Left Column - Requester Info */}
                        <div className="md:col-span-1 space-y-4">
                            <InfoSection title="Requester Information">
                                <InfoItem label="Name" value={ticket?.customer?.name} />
                                <InfoItem label="Phone" value={ticket?.customer?.phone} />
                                <InfoItem label="Email" value={ticket?.customer?.email} />
                                <InfoItem label="Status" value={ticket?.customer?.status} />
                            </InfoSection>
                            <InfoSection title="Ticket Details">
                                <InfoItem label="Issue Type" value={ticket?.issue_type.replace(/_/g, ' ')} />
                                <InfoItem label="Category" value={ticket?.issue_category.replace(/_/g, ' ')} />
                                <InfoItem label="Priority" value={<Badge priority={ticket?.priority} />} />
                                <InfoItem label="Agent" value={ticket?.assignedUser?.name || 'N/A'} />
                                <InfoItem label="Status" value={<Badge status={ticket?.status} />} />
                                <InfoItem label="SLA Deadline" value={slaDeadline ? slaDeadline.toLocaleString() : 'Not started'} />
                                <InfoItem label="Ticket Age" value={formatDistanceToNow(new Date(ticket?.created_at), { addSuffix: true })} />
                                <InfoItem label="Created" value={new Date(ticket?.created_at).toLocaleString()} />
                                <InfoItem label="Last Updated" value={new Date(ticket?.resolved_at).toLocaleString()} />
                            </InfoSection>
                        </div>

                        {/* Right Column - Issue and Comments */}
                        <div className="md:col-span-2 space-y-6">
                            <InfoSection title="Issue Reason">
                                <p className="text-slate-700 text-sm">{ticket?.description || "NA"}</p>
                            </InfoSection>

                            <InfoSection title="Comments">
                                <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                {Array.isArray(comments) && comments?.length > 0 ? (
                                    comments?.map(comment => (
                                    <div key={comment.id} className="text-sm bg-slate-50 p-3 rounded-md">
                                        <div className="flex justify-between items-center mb-1">
                                        <p className="font-semibold text-slate-800">{user?.name}</p>
                                        <p className="text-xs text-slate-500">{formatDistanceToNow(new Date(comment?.createdAt), { addSuffix: true })}</p>
                                        </div>
                                        <p className="text-slate-600">{comment?.comment}</p>
                                    </div>
                                    ))
                                ) : <p className="text-slate-500 text-sm">No comments yet.</p>}
                                </div>
                            </InfoSection>
                        </div>
                    </div>
                </div>

                {canTakeAction && (
                    <div className="p-4 border-t space-y-4">
                        <div>
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Add a comment..."
                            className="w-full border border-slate-300 rounded-md p-2 text-sm focus:ring-primary focus:border-primary"
                            rows={3}
                        />
                        </div>
                        <div className="flex flex-wrap justify-end items-center gap-4">
                          <button onClick={handleAddComment} className="px-4 py-2 bg-slate-200 text-slate-800 text-sm font-medium rounded-md hover:bg-slate-300">Add Comment</button>
                          <button onClick={handleResolveTicket} className="px-4 py-2 bg-green-500 text-white text-sm font-medium rounded-md hover:bg-green-600">Resolve Ticket</button>
                        </div>
                    </div>
                )}
            </>
        )}
        
        {activeTab === 'history' && (
            <TicketHistoryView ticket={ticket} users={users} />
        )}
      </div>
    </div>
  );
};

const InfoSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white border border-slate-200 rounded-lg p-4">
    <h3 className="font-bold text-slate-800 mb-3 text-md">{title}</h3>
    <div className="space-y-2">{children}</div>
  </div>
);

const InfoItem: React.FC<{ label: string; value?: string | React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between items-start text-sm">
    <span className="font-medium text-slate-600">{label}:</span>
    <span className="text-slate-800 text-right">{value}</span>
  </div>
);


export default TicketDetailModal;
