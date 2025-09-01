import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
    Activity, 
    Plus, 
    X, 
    Search, 
    Loader2, 
    AlertTriangle,
    Zap,
    Mountain,
    TreePine
} from 'lucide-react';
import { useTrekForm } from '@/contexts/TrekFormContext';
import { apiVendor } from '@/lib/api';
import { toast } from 'sonner';

const ActivitiesSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();
    
    // Local state
    const [availableActivities, setAvailableActivities] = useState([]);
    const [activityCategories, setActivityCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activitySearchTerm, setActivitySearchTerm] = useState('');
    const [activitySearchResults, setActivitySearchResults] = useState([]);
    const [showActivityDropdown, setShowActivityDropdown] = useState(false);
    const [showActivityModal, setShowActivityModal] = useState(false);
    const [newActivity, setNewActivity] = useState({
        name: '',
        category_name: ''
    });
    const [categorySearchTerm, setCategorySearchTerm] = useState('');
    const [categorySearchResults, setCategorySearchResults] = useState([]);
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);

    // Fetch activities and categories on mount
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [activitiesRes, categoriesRes] = await Promise.all([
                    apiVendor.getActivities(),
                    apiVendor.getActivityCategories()
                ]);
                
                setAvailableActivities(activitiesRes.data || []);
                setActivityCategories(categoriesRes.data || []);
            } catch (error) {
                console.error('Error fetching activities:', error);
                toast.error('Failed to load activities');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Search activities function (from original)
    const searchActivities = async (searchTerm) => {
        if (!searchTerm?.trim()) {
            setActivitySearchResults([]);
            return;
        }

        try {
            const response = await apiVendor.searchActivities(searchTerm, 10);
            setActivitySearchResults(response.data || []);
        } catch (error) {
            console.error("Error searching activities:", error);
            setActivitySearchResults([]);
        }
    };

    // Search categories function (from original)  
    const searchCategories = async (searchTerm) => {
        if (!searchTerm?.trim()) {
            setCategorySearchResults([]);
            return;
        }

        const filtered = activityCategories.filter(cat =>
            cat.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setCategorySearchResults(filtered);
    };

    // Debounced activity search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            searchActivities(activitySearchTerm);
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [activitySearchTerm]);

    // Debounced category search
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            searchCategories(categorySearchTerm);
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [categorySearchTerm]);

    // Click outside handlers
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (showActivityDropdown && !event.target.closest(".activity-search-container")) {
                setShowActivityDropdown(false);
            }
            if (showCategoryDropdown && !event.target.closest(".category-search-container")) {
                setShowCategoryDropdown(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [showActivityDropdown, showCategoryDropdown]);

    // Handle activity selection
    const handleActivitySelect = (activity) => {
        const currentActivities = formData.selectedActivities || [];
        if (!currentActivities.find(a => a.id === activity.id)) {
            updateField('selectedActivities', [...currentActivities, activity]);
            toast.success(`${activity.name} added to trek activities`);
        } else {
            toast.info('Activity already selected');
        }
        setActivitySearchTerm('');
        setActivitySearchResults([]);
        setShowActivityDropdown(false);
    };

    // Remove activity
    const handleRemoveActivity = (activityId) => {
        const currentActivities = formData.selectedActivities || [];
        const updated = currentActivities.filter(a => a.id !== activityId);
        updateField('selectedActivities', updated);
        toast.success('Activity removed');
    };

    // Handle creating new category
    const handleCreateNewCategory = async (categoryName) => {
        try {
            const response = await apiVendor.createActivityCategory({
                category_name: categoryName.trim()
            });

            if (response.success) {
                // Add to categories list
                const newCategory = categoryName.trim();
                setActivityCategories(prev => [...prev, newCategory]);
                
                // Set it as selected category
                setNewActivity(prev => ({
                    ...prev,
                    category_name: newCategory
                }));
                
                // Close dropdown and clear search
                setShowCategoryDropdown(false);
                setCategorySearchTerm('');
                setCategorySearchResults([]);
                
                toast.success(`Category '${newCategory}' created successfully!`);
            } else {
                toast.error(response.message || 'Failed to create category');
            }
        } catch (error) {
            console.error('Error creating category:', error);
            toast.error('Failed to create category');
        }
    };

    // Handle adding new activity
    const handleAddNewActivity = async () => {
        if (!newActivity.name.trim()) {
            toast.error('Please enter activity name');
            return;
        }

        if (!newActivity.category_name.trim()) {
            toast.error('Please select or enter a category');
            return;
        }

        try {
            const response = await apiVendor.createActivity({
                name: newActivity.name.trim(),
                category_name: newActivity.category_name.trim()
            });

            if (response.success) {
                // Add to available activities
                const newActivityData = response.data;
                setAvailableActivities(prev => [...prev, newActivityData]);
                
                // Add to selected activities
                const currentActivities = formData.selectedActivities || [];
                updateField('selectedActivities', [...currentActivities, newActivityData]);
                
                // Reset modal
                setNewActivity({ name: '', category_name: '' });
                setCategorySearchTerm('');
                setCategorySearchResults([]);
                setShowActivityModal(false);
                
                toast.success('New activity created and added to trek');
            } else {
                toast.error(response.message || 'Failed to create activity');
            }
        } catch (error) {
            console.error('Error creating activity:', error);
            toast.error('Failed to create activity');
        }
    };

    // Get popular activities by category
    const getActivitiesByCategory = () => {
        const grouped = {};
        availableActivities.forEach(activity => {
            const category = activity.category_name || 'Other';
            if (!grouped[category]) {
                grouped[category] = [];
            }
            grouped[category].push(activity);
        });
        return grouped;
    };

    const activitiesByCategory = useMemo(() => getActivitiesByCategory(), [availableActivities]);
    const selectedActivityIds = useMemo(() => 
        formData.selectedActivities?.map(a => a.id) || [], 
        [formData.selectedActivities]
    );

    if (loading) {
        return (
            <Card>
                <CardContent className="p-6 text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
                    <p>Loading activities...</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Instructions */}
            <Alert className="border-emerald-200 bg-emerald-50">
                <Activity className="h-4 w-4" />
                <AlertDescription>
                    <strong>Trek Activities:</strong> Select activities that participants will experience during your trek. 
                    These help travelers understand what to expect and attract the right audience.
                </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Activity Selection */}
                <Card className="border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50">
                    <CardHeader>
                        <CardTitle className="text-lg text-emerald-800 flex items-center gap-2">
                            <Zap className="h-5 w-5" />
                            Add Activities
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Activity Search */}
                        <div>
                            <Label className="text-sm font-semibold text-emerald-800 mb-3 block">
                                Search Activities
                            </Label>
                            <div className="relative activity-search-container">
                                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <Input
                                    placeholder="Search for activities..."
                                    value={activitySearchTerm}
                                    onChange={(e) => setActivitySearchTerm(e.target.value)}
                                    onFocus={() => setShowActivityDropdown(true)}
                                    className="pl-10 border-2 focus:border-emerald-500"
                                />
                                {showActivityDropdown && (
                                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-60 overflow-y-auto">
                                        {activitySearchResults.length > 0 ? (
                                            <>
                                                {activitySearchResults.map((activity) => (
                                                    <div
                                                        key={activity.id}
                                                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm border-b border-gray-100 last:border-b-0"
                                                        onClick={() => handleActivitySelect(activity)}
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span className="font-medium">{activity.name}</span>
                                                            <Badge className="bg-emerald-100 text-emerald-800 text-xs">
                                                                {activity.category_name}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                ))}
                                                <div className="border-t border-gray-200">
                                                    <div
                                                        className="px-3 py-2 hover:bg-emerald-50 cursor-pointer text-sm text-emerald-600 font-medium"
                                                        onClick={() => {
                                                            setNewActivity({ name: activitySearchTerm, category_name: '' });
                                                            setCategorySearchTerm('');
                                                            setCategorySearchResults([]);
                                                            setShowActivityModal(true);
                                                        }}
                                                    >
                                                        ➕ Add "{activitySearchTerm}" as new activity
                                                    </div>
                                                </div>
                                            </>
                                        ) : activitySearchTerm.trim() && (
                                            <div className="px-3 py-2">
                                                <div className="text-sm text-gray-500 mb-2">
                                                    No activities found for "{activitySearchTerm}"
                                                </div>
                                                <div
                                                    className="text-sm text-emerald-600 cursor-pointer hover:underline"
                                                    onClick={() => {
                                                        setNewActivity({ name: activitySearchTerm, category_name: '' });
                                                        setCategorySearchTerm('');
                                                        setCategorySearchResults([]);
                                                        setShowActivityModal(true);
                                                    }}
                                                >
                                                    ➕ Create new activity
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Popular Activities by Category */}
                        <div>
                            <Label className="text-sm font-semibold text-emerald-800 mb-3 block">
                                Popular Activities
                            </Label>
                            <div className="space-y-3">
                                {Object.entries(activitiesByCategory).slice(0, 3).map(([category, activities]) => (
                                    <div key={category}>
                                        <h5 className="text-xs font-medium text-emerald-700 mb-2 flex items-center gap-1">
                                            <TreePine className="h-3 w-3" />
                                            {category}
                                        </h5>
                                        <div className="grid grid-cols-1 gap-2">
                                            {activities.slice(0, 8).map((activity) => {
                                                const isSelected = selectedActivityIds.includes(activity.id);
                                                return (
                                                    <div key={activity.id} className="flex items-center space-x-2">
                                                        <Checkbox
                                                            id={`pop-${activity.id}`}
                                                            checked={isSelected}
                                                            onCheckedChange={(checked) => {
                                                                if (checked) {
                                                                    handleActivitySelect(activity);
                                                                } else {
                                                                    handleRemoveActivity(activity.id);
                                                                }
                                                            }}
                                                        />
                                                        <Label
                                                            htmlFor={`pop-${activity.id}`}
                                                            className="text-sm cursor-pointer"
                                                        >
                                                            {activity.name}
                                                        </Label>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Selected Activities */}
                <Card className="border-2 border-teal-200 bg-gradient-to-br from-teal-50 to-cyan-50">
                    <CardHeader>
                        <CardTitle className="text-lg text-teal-800 flex items-center gap-2">
                            ✅ Selected Activities ({formData.selectedActivities?.length || 0})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {!formData.selectedActivities?.length ? (
                            <div className="text-center py-6">
                                <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                                <p className="text-gray-600 mb-2">No activities selected</p>
                                <p className="text-sm text-gray-500">
                                    Search and add activities to showcase your trek experience
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {formData.selectedActivities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="flex items-center justify-between p-3 bg-white rounded-lg border border-teal-200"
                                    >
                                        <div>
                                            <p className="font-medium text-gray-900">{activity.name}</p>
                                            <p className="text-sm text-teal-600">{activity.category_name}</p>
                                        </div>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => handleRemoveActivity(activity.id)}
                                            className="text-red-600 hover:bg-red-50"
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Add New Activity Modal - Exactly as in original */}
            {showActivityModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-emerald-800">
                                Add New Activity
                            </h3>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                    setShowActivityModal(false);
                                    setNewActivity({ name: '', category_name: '' });
                                    setCategorySearchTerm('');
                                    setCategorySearchResults([]);
                                    setShowCategoryDropdown(false);
                                }}
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="activity-name" className="text-sm font-medium">
                                    Activity Name *
                                </Label>
                                <Input
                                    id="activity-name"
                                    placeholder="e.g., Rock Climbing, River Crossing"
                                    value={newActivity.name}
                                    onChange={(e) =>
                                        setNewActivity(prev => ({ ...prev, name: e.target.value }))
                                    }
                                    className="mt-1"
                                />
                            </div>

                            <div>
                                <Label htmlFor="activity-category" className="text-sm font-medium">
                                    Category *
                                </Label>
                                <div className="relative category-search-container">
                                    <Input
                                        id="activity-category"
                                        placeholder="Search or enter category..."
                                        value={newActivity.category_name}
                                        onChange={(e) => {
                                            setNewActivity(prev => ({ ...prev, category_name: e.target.value }));
                                            setCategorySearchTerm(e.target.value);
                                        }}
                                        onFocus={() => {
                                            setShowCategoryDropdown(true);
                                            // If no search term, show all categories
                                            if (!categorySearchTerm) {
                                                setCategorySearchResults([]);
                                            }
                                        }}
                                        className="mt-1"
                                    />
                                    {showCategoryDropdown && (
                                        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-40 overflow-y-auto">
                                            {/* Show filtered categories or all categories */}
                                            {(categorySearchResults.length > 0 ? categorySearchResults : activityCategories).map((category, index) => (
                                                <div
                                                    key={index}
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                                    onClick={() => {
                                                        setNewActivity(prev => ({
                                                            ...prev,
                                                            category_name: category
                                                        }));
                                                        setShowCategoryDropdown(false);
                                                        setCategorySearchTerm('');
                                                        setCategorySearchResults([]);
                                                    }}
                                                >
                                                    {category}
                                                </div>
                                            ))}
                                            {/* Add New Category option - show if searching for non-existing category */}
                                            {categorySearchTerm.trim() && 
                                             !activityCategories.some(cat => cat.toLowerCase().includes(categorySearchTerm.toLowerCase())) && (
                                                <div className="border-t border-gray-200">
                                                    <div
                                                        className="px-3 py-2 hover:bg-emerald-50 cursor-pointer text-sm text-emerald-600 font-medium"
                                                        onClick={() => handleCreateNewCategory(categorySearchTerm)}
                                                    >
                                                        ➕ Add "{categorySearchTerm}" as new category
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setShowActivityModal(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                onClick={handleAddNewActivity}
                                className="bg-emerald-600 hover:bg-emerald-700"
                            >
                                Add Activity
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Validation Errors */}
            {validationErrors.activities && (
                <Alert className="border-red-200 bg-red-50">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800">
                        {validationErrors.activities}
                    </AlertDescription>
                </Alert>
            )}
        </div>
    );
};

export default ActivitiesSection;