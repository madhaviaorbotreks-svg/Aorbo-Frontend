
import React, { useState, useEffect } from 'react';
import { FAQ, Category, FAQStatus, Audience } from '../../../Type/OmniFAQTypes';
import { Button, Modal, Badge } from './UI';
import { Sparkles, Tag, HelpCircle, FileText, Pin, LayoutList, MessageCircle, AlertTriangle, CheckCircle2, X } from 'lucide-react';
// import { refineContent, generateTags } from './services/geminiService';

interface FAQEditorProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (faq: Partial<FAQ>) => void;
    initialData?: FAQ | null;
    categories: Category[];
    currentAudience: Audience;
    activeCategoryId?: string | null;
}

export const FAQEditor: React.FC<FAQEditorProps> = ({
    isOpen, onClose, onSave, initialData, categories, currentAudience, activeCategoryId
}) => {
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [tags, setTags] = useState<string[]>([]);
    const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
    const [isPinned, setIsPinned] = useState(false);
    const [enableChatSupport, setEnableChatSupport] = useState(false);
    const [status, setStatus] = useState<FAQStatus>(FAQStatus.DRAFT);

    // AI States
    const [isRefining, setIsRefining] = useState(false);
    const [isTagging, setIsTagging] = useState(false);

    // Feedback States
    const [refineNotification, setRefineNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);
    const [tagNotification, setTagNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    const selectedCategory = categories.find(c => c.id === categoryId);
    const isGeneralQuestions = selectedCategory?.name === 'General Questions';

    useEffect(() => {
        setRefineNotification(null);
        setTagNotification(null);
        setSuggestedTags([]);

        if (initialData) {
            setQuestion(initialData.question);
            setAnswer(initialData.answer);
            setCategoryId(initialData.category_id);
            setTags(initialData.tags);
            setIsPinned(initialData.isPinned);
            setEnableChatSupport(initialData.enableChatSupport || false);
            setStatus(initialData.status);
        } else {
            setQuestion('');
            setAnswer('');
            setCategoryId(activeCategoryId || (categories.length > 0 ? categories[0].id : ''));
            setTags([]);
            setIsPinned(false);
            setEnableChatSupport(false);
            setStatus(FAQStatus.DRAFT);
        }
    }, [initialData, categories, isOpen, activeCategoryId]);

    // Reset enableChatSupport if category is changed away from "General Questions"
    useEffect(() => {
        if (!isGeneralQuestions && enableChatSupport) {
            setEnableChatSupport(false);
        }
    }, [categoryId, isGeneralQuestions]);

    // Clear notifications
    useEffect(() => {
        if (refineNotification) {
            const timer = setTimeout(() => setRefineNotification(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [refineNotification]);

    useEffect(() => {
        if (tagNotification) {
            const timer = setTimeout(() => setTagNotification(null), 3000);
            return () => clearTimeout(timer);
        }
    }, [tagNotification]);

    //   const handleRefine = async () => {
    //     if (!question || !answer) return;
    //     setIsRefining(true);
    //     setRefineNotification(null);
    //     try {
    //       const refined = await refineContent(question, answer);
    //       setQuestion(refined.question);
    //       setAnswer(refined.answer);
    //       setRefineNotification({ type: 'success', message: 'Refined successfully!' });
    //     } catch (e) {
    //       setRefineNotification({ type: 'error', message: 'Refinement failed.' });
    //     } finally {
    //       setIsRefining(false);
    //     }
    //   };

    //   const handleGenerateTags = async () => {
    //     if (!question && !answer) return;
    //     setIsTagging(true);
    //     setTagNotification(null);
    //     setSuggestedTags([]);
    //     try {
    //       const newTags = await generateTags(question, answer);
    //       const uniqueSuggestions = newTags.filter(t => !tags.includes(t));

    //       if (uniqueSuggestions.length > 0) {
    //         setSuggestedTags(uniqueSuggestions);
    //         setTagNotification({ type: 'success', message: 'Suggestions ready!' });
    //       } else {
    //         setTagNotification({ type: 'error', message: 'No new tags found.' });
    //       }
    //     } catch (e) {
    //       setTagNotification({ type: 'error', message: 'Failed to generate.' });
    //     } finally {
    //       setIsTagging(false);
    //     }
    //   };

    const addSuggestedTag = (tag: string) => {
        setTags(prev => [...prev, tag]);
        setSuggestedTags(prev => prev.filter(t => t !== tag));
    };

    const handleSave = () => {
        onSave({
            id: initialData?.id,
            question,
            role_type: currentAudience,
            answer,
            category_id: categoryId,
            status,
            tags,
            top_list: isPinned
            //   isPinned,
            //   enableChatSupport: isGeneralQuestions ? enableChatSupport : false,
            //   audience: currentAudience,
            //   source: isRefining || isTagging ? 'AI_GENERATED' : 'MANUAL',
            //   lastUpdated: new Date().toISOString()
        });
        onClose();
    };

    const removeTag = (t: string) => setTags(tags.filter(tag => tag !== t));
    const addTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const val = e.currentTarget.value.trim();
            if (val && !tags.includes(val)) {
                setTags([...tags, val]);
                e.currentTarget.value = '';
            }
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={initialData ? "Edit FAQ" : "Create New FAQ"}
            size="xl"
            footer={
                <>
                    <Button variant="ghost" onClick={onClose} className="text-slate-500 hover:text-slate-700">Cancel</Button>
                    <Button onClick={handleSave} disabled={!question || !answer} variant="gradient" className="min-w-[140px]">
                        {initialData ? "Save Changes" : "Create FAQ"}
                    </Button>
                </>
            }
        >
            <div className="grid grid-cols-12 gap-8">

                {/* Left Column: Main Content */}
                <div className="col-span-12 lg:col-span-8 space-y-6">
                    {/* Question */}
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                            <HelpCircle className="w-4 h-4 text-indigo-500" />
                            Question
                        </label>
                        <div className="relative group">
                            <input
                                type="text"
                                className="w-full rounded-xl border-slate-200 bg-slate-50 border px-4 py-3 text-base focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm group-hover:bg-white"
                                placeholder="e.g., How do I reset my password?"
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Answer with AI Refine */}
                    <div className="space-y-2">
                        <div className="flex justify-between items-end">
                            <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                <FileText className="w-4 h-4 text-indigo-500" />
                                Answer
                            </label>
                            {/* <div className="flex items-center gap-3">
                                {refineNotification && (
                                    <div className={`text-xs font-medium flex items-center gap-1.5 animate-in fade-in slide-in-from-right-4 duration-300 ${refineNotification.type === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
                                        {refineNotification.type === 'success' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                                        {refineNotification.message}
                                    </div>
                                )}
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    //   onClick={handleRefine} 
                                    isLoading={isRefining}
                                    disabled={isRefining || !question || !answer}
                                    className="text-indigo-600 border-indigo-100 bg-indigo-50/50 hover:bg-indigo-100 hover:border-indigo-200 transition-all"
                                    icon={<Sparkles className="w-3 h-3" />}
                                >
                                    Refine with AI
                                </Button>
                            </div> */}
                        </div>
                        <div className="relative">
                            <textarea
                                className="w-full rounded-xl border-slate-200 bg-slate-50 border px-4 py-3 text-sm min-h-[300px] focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-mono leading-relaxed resize-none shadow-sm transition-all focus:bg-white"
                                placeholder="Enter the detailed answer here... (Markdown supported)"
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Right Column: Settings */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    <div className="bg-slate-50/80 p-6 rounded-2xl border border-slate-100 space-y-6">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Configuration</h4>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                            <div className="relative">
                                <select
                                    value={categoryId}
                                    onChange={(e) => setCategoryId(e.target.value)}
                                    className="w-full rounded-lg border-slate-200 bg-white border px-3 py-2.5 text-sm focus:ring-indigo-500 focus:border-indigo-500 appearance-none shadow-sm"
                                >
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                                <div className="absolute right-3 top-3 pointer-events-none">
                                    <LayoutList className="w-4 h-4 text-slate-400" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                            <div className="grid grid-cols-2 gap-2 p-1 bg-white rounded-lg border border-slate-200">
                                {[FAQStatus.DRAFT, FAQStatus.LIVE].map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => setStatus(s)}
                                        className={`text-xs font-medium py-1.5 rounded-md transition-all ${status === s
                                                ? s === FAQStatus.PUBLISHED ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                                                : 'text-slate-400 hover:bg-slate-50'
                                            }`}
                                    >
                                        {s.charAt(0) + s.slice(1).toLowerCase()}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2 space-y-3">
                            <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${isPinned ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-300'}`}>
                                <input
                                    type="checkbox"
                                    checked={isPinned}
                                    onChange={e => setIsPinned(e.target.checked)}
                                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                                />
                                <div className="ml-3 flex items-center text-sm font-medium text-slate-700">
                                    <Pin className={`w-4 h-4 mr-2 ${isPinned ? 'fill-indigo-500 text-indigo-500' : 'text-slate-400'}`} />
                                    Pin to top
                                </div>
                            </label>

                            {isGeneralQuestions && (
                                <label className={`flex items-start p-3 rounded-lg border cursor-pointer transition-all ${enableChatSupport ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:border-indigo-300'}`}>
                                    <input
                                        type="checkbox"
                                        checked={enableChatSupport}
                                        onChange={e => setEnableChatSupport(e.target.checked)}
                                        className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4 mt-0.5"
                                    />
                                    <div className="ml-3">
                                        <div className="flex items-center text-sm font-medium text-slate-700">
                                            <MessageCircle className={`w-4 h-4 mr-2 ${enableChatSupport ? 'text-indigo-500' : 'text-slate-400'}`} />
                                            Enable Chat Support
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1 leading-tight">
                                            Show "Chat with Us" option if user dislikes answer.
                                        </p>
                                    </div>
                                </label>
                            )}
                        </div>
                    </div>

                    <div className="bg-slate-50/80 p-6 rounded-2xl border border-slate-100">
                        <div className="flex flex-col gap-2 mb-4">
                            <div className="flex justify-between items-center">
                                <label className="block text-sm font-medium text-slate-700">Tags</label>
                                {/* <div className="flex items-center gap-2">
                                    {tagNotification && (
                                        <span className={`text-[10px] font-medium animate-in fade-in duration-300 ${tagNotification.type === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
                                            {tagNotification.message}
                                        </span>
                                    )}
                                    <button
                                        //  onClick={handleGenerateTags}
                                        disabled={isTagging || (!question && !answer)}
                                        className="text-xs text-indigo-600 hover:text-indigo-700 font-medium flex items-center disabled:opacity-50 transition-colors"
                                    >
                                        {isTagging ? <span className="animate-spin mr-1">⚡</span> : <Sparkles className="w-3 h-3 mr-1" />}
                                        Auto-Suggest
                                    </button>
                                </div> */}
                            </div>
                        </div>

                        {/* Suggested Tags Area */}
                        {suggestedTags.length > 0 && (
                            <div className="mb-4 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100 border-dashed animate-in fade-in slide-in-from-top-1">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs font-semibold text-indigo-600 flex items-center gap-1.5">
                                        <Sparkles className="w-3 h-3" /> Suggested (Click to add):
                                    </span>
                                    <button onClick={() => setSuggestedTags([])} className="text-[10px] text-indigo-400 hover:text-indigo-600 font-medium">Dismiss All</button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {suggestedTags.map(tag => (
                                        <button
                                            key={tag}
                                            onClick={() => addSuggestedTag(tag)}
                                            className="inline-flex items-center px-2 py-1 rounded border border-indigo-200 bg-white text-indigo-700 text-xs shadow-sm hover:bg-indigo-50 hover:border-indigo-300 transition-all active:scale-95"
                                        >
                                            <span className="mr-1 text-indigo-400 font-bold">+</span> {tag}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2 mb-3 min-h-[40px]">
                            {tags && tags?.length > 0 ? tags.map(tag => (
                                <span key={tag} className="inline-flex items-center px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-600 text-xs shadow-sm group">
                                    #{tag}
                                    <button onClick={() => removeTag(tag)} className="ml-1.5 text-slate-300 group-hover:text-red-400 transition-colors hover:bg-slate-100 rounded-full w-4 h-4 flex items-center justify-center">
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            )) : (
                                <span className="text-xs text-slate-400 italic py-1">No tags added yet...</span>
                            )}
                        </div>
                        <div className="relative">
                            <Tag className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                            <input
                                type="text"
                                className="w-full rounded-lg border-slate-200 bg-white border pl-9 pr-3 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-shadow"
                                placeholder="Type tag and press Enter..."
                                onKeyDown={addTag}
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Modal>
    );
};
