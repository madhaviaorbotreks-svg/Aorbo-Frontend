import React, { useState, useEffect } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

import { Button } from '@/components/ui/button';

import { Input } from '@/components/ui/input';

import { Label } from '@/components/ui/label';

import { Badge } from '@/components/ui/badge';

import { Checkbox } from '@/components/ui/checkbox';

import { Alert, AlertDescription } from '@/components/ui/alert';

import { Plus, X, Package, CheckCircle, Search, Users, AlertCircle } from 'lucide-react';

import { useTrekForm } from '@/contexts/TrekFormContext';

import { apiVendor } from '@/lib/api';

import { toast } from 'sonner';



const InclusionsSection = () => {

    const { formData, updateField, validationErrors } = useTrekForm();



    // Local state

    const [availableInclusions, setAvailableInclusions] = useState([]);

    const [availableExclusions, setAvailableExclusions] = useState([]);

    const [loading, setLoading] = useState(true);

    const [customInclusionInput, setCustomInclusionInput] = useState('');

    const [customExclusionInput, setCustomExclusionInput] = useState('');

    const [inclusionSearchResults, setInclusionSearchResults] = useState([]);

    const [exclusionSearchResults, setExclusionSearchResults] = useState([]);

    const [inclusionSearchLoading, setInclusionSearchLoading] = useState(false);

    const [exclusionSearchLoading, setExclusionSearchLoading] = useState(false);



    // Modal states

    const [showInclusionModal, setShowInclusionModal] = useState(false);

    const [showExclusionModal, setShowExclusionModal] = useState(false);

    const [newInclusion, setNewInclusion] = useState('');

    const [newExclusion, setNewExclusion] = useState('');

    // Track newly created items for auto-selection

    const [newlyCreatedExclusionName, setNewlyCreatedExclusionName] = useState(null);
    const [newlyCreatedInclusionName, setNewlyCreatedInclusionName] = useState(null);



    // Fetch available inclusions and exclusions on mount

    useEffect(() => {

        const fetchData = async () => {

            try {

                setLoading(true);



                // Fetch inclusions

                const inclusionsResponse = await apiVendor.getInclusions();

                if (inclusionsResponse.success) {

                    setAvailableInclusions(inclusionsResponse.data || []);

                }



                // Fetch exclusions

                const exclusionsResponse = await apiVendor.getExclusions();

                if (exclusionsResponse.success) {

                    setAvailableExclusions(exclusionsResponse.data || []);

                }

            } catch (error) {

                console.error('Error fetching data:', error);

                toast.error('Failed to load data');

            } finally {

                setLoading(false);

            }

        };



        fetchData();

    }, []);






    // Auto-select newly created exclusions

    useEffect(() => {

        if (newlyCreatedExclusionName) {

            const currentExclusions = formData.customExclusions || [];

            if (!currentExclusions.includes(newlyCreatedExclusionName)) {

                updateField('customExclusions', [...currentExclusions, newlyCreatedExclusionName]);

            }

            setNewlyCreatedExclusionName(null);

        }

    }, [newlyCreatedExclusionName, formData.customExclusions, updateField]);

    // Auto-select newly created inclusions

    // useEffect(() => {

    //     if (newlyCreatedInclusionName) {

    //         const currentInclusions = formData.customInclusions || [];

    //         if (!currentInclusions.includes(newlyCreatedInclusionName)) {

    //             updateField('customInclusions', [...currentInclusions, newlyCreatedInclusionName]);

    //         }

    //         setNewlyCreatedInclusionName(null);

    //     }

    // }, [newlyCreatedInclusionName, formData.customInclusions, updateField]);



    // Search inclusions with debouncing

    useEffect(() => {

        const searchInclusions = async () => {

            if (!customInclusionInput.trim()) {

                setInclusionSearchResults([]);

                return;

            }

            try {

                setInclusionSearchLoading(true);

                const response = await apiVendor.searchInclusions(customInclusionInput.trim());

                if (response.success) {

                    setInclusionSearchResults(response.data || []);

                }

            } catch (error) {

                console.error('Error searching inclusions:', error);

                setInclusionSearchResults([]);

            } finally {

                setInclusionSearchLoading(false);

            }

        };



        const timeoutId = setTimeout(searchInclusions, 300);

        return () => clearTimeout(timeoutId);

    }, [customInclusionInput]);



    // Search exclusions with debouncing

    useEffect(() => {

        const searchExclusions = async () => {

            if (!customExclusionInput.trim()) {

                setExclusionSearchResults([]);

                return;

            }

            try {

                setExclusionSearchLoading(true);

                const response = await apiVendor.searchExclusions(customExclusionInput.trim());

                if (response.success) {

                    setExclusionSearchResults(response.data || []);

                }

            } catch (error) {

                console.error('Error searching exclusions:', error);

                setExclusionSearchResults([]);

            } finally {

                setExclusionSearchLoading(false);

            }

        };



        const timeoutId = setTimeout(searchExclusions, 300);

        return () => clearTimeout(timeoutId);

    }, [customExclusionInput]);



    // Handle inclusion selection

    const handleInclusionSelect = (inclusionId, checked) => {

        const currentInclusions = formData.selectedInclusions || [];

        let updatedInclusions;



        if (checked) {

            updatedInclusions = [...currentInclusions, inclusionId];

        } else {

            updatedInclusions = currentInclusions.filter(id => id !== inclusionId);

        }



        updateField('selectedInclusions', updatedInclusions);

    };



    // Add custom inclusion

    const handleAddCustomInclusion = async () => {

        const input = customInclusionInput.trim();

        if (!input) {

            toast.error('Please enter a custom inclusion');

            return;

        }



        if (input.length < 3) {

            toast.error('Custom inclusion must be at least 3 characters');

            return;

        }



        if (input.length > 100) {

            toast.error('Custom inclusion must be less than 100 characters');

            return;

        }



        const currentCustomInclusions = formData.customInclusions || [];



        // Check if already exists in local state

        if (currentCustomInclusions.includes(input)) {

            toast.error('This custom inclusion already exists');

            return;

        }



        try {

            // Call backend API to create inclusion in database

            const response = await apiVendor.createInclusion({

                name: input,

                description: null

            });



            if (response.success) {

                // Handle both new creation and existing inclusion

                if (response.isExisting) {

                    toast.success('Inclusion already exists and has been selected');

                } else {

                    toast.success('Custom inclusion added and saved to database');

                }


                // ✅ Add the ID to selectedInclusions, not the text to customInclusions
                const inclusionId = response.data.id;
                const currentSelected = formData.selectedInclusions || [];

                // Only add if not already selected
                if (!currentSelected.includes(inclusionId)) {
                    const updatedSelected = [...currentSelected, inclusionId];
                    updateField('selectedInclusions', updatedSelected);
                    console.log('✅ Added custom inclusion ID to selected:', inclusionId);
                }

                setCustomInclusionInput('');



                // Refresh available inclusions to include the new one

                const inclusionsResponse = await apiVendor.getInclusions();

                if (inclusionsResponse.success) {

                    setAvailableInclusions(inclusionsResponse.data || []);

                    // Set the newly created inclusion name for auto-selection
                    // setNewlyCreatedInclusionName(input.trim());

                }

            } else {

                toast.error(response.message || 'Failed to save inclusion to database');

            }

        } catch (error) {

            console.error('Error creating inclusion:', error);

            toast.error('Failed to save inclusion to database');

        }

    };



    // Remove custom inclusion

    const handleRemoveCustomInclusion = (index) => {

        const currentCustomInclusions = formData.customInclusions || [];

        const updatedCustomInclusions = currentCustomInclusions.filter((_, i) => i !== index);

        updateField('customInclusions', updatedCustomInclusions);

        toast.success('Custom inclusion removed');

    };



    // Handle modal inclusion add

    const handleModalInclusionAdd = async () => {

        if (!newInclusion.trim()) {

            toast.error('Please enter an inclusion');

            return;

        }



        try {

            const response = await apiVendor.createInclusion({

                name: newInclusion.trim(),

                description: null

            });



            if (response.success) {

                // Handle both new creation and existing inclusion

                if (response.isExisting) {

                    toast.success('Inclusion already exists and has been selected');

                } else {

                    toast.success('Inclusion added and selected successfully');

                }


                // ✅ Add the ID to selectedInclusions, not the text
                const inclusionId = response.data.id;
                const currentSelected = formData.selectedInclusions || [];

                // Only add if not already selected
                if (!currentSelected.includes(inclusionId)) {
                    const updatedSelected = [...currentSelected, inclusionId];
                    updateField('selectedInclusions', updatedSelected);
                    console.log('✅ Added modal inclusion ID to selected:', inclusionId);
                }

                // Refresh inclusions list

                const inclusionsResponse = await apiVendor.getInclusions();

                if (inclusionsResponse.success) {

                    setAvailableInclusions(inclusionsResponse.data || []);

                    // Set the newly created inclusion name for auto-selection
                    // setNewlyCreatedInclusionName(newInclusion.trim());

                }



                setNewInclusion('');

                setShowInclusionModal(false);

            } else {

                toast.error(response.message || 'Failed to add inclusion');

            }

        } catch (error) {

            console.error('Error adding inclusion:', error);

            toast.error('Failed to add inclusion');

        }

    };



    // Handle modal exclusion add  

    const handleModalExclusionAdd = async () => {

        if (!newExclusion.trim()) {

            toast.error('Please enter an exclusion');

            return;

        }



        try {

            const response = await apiVendor.createExclusion({

                name: newExclusion.trim(),

                description: null

            });



            if (response.success) {

                // Handle both new creation and existing exclusion

                if (response.isExisting) {

                    toast.success('Exclusion already exists and has been selected');

                } else {

                    toast.success('Exclusion added and selected successfully');

                }



                // Refresh exclusions list

                const exclusionsResponse = await apiVendor.getExclusions();

                if (exclusionsResponse.success) {

                    setAvailableExclusions(exclusionsResponse.data || []);

                    // Set the newly created exclusion name for auto-selection
                    setNewlyCreatedExclusionName(newExclusion.trim());

                }



                setNewExclusion('');

                setShowExclusionModal(false);

            } else {

                toast.error(response.message || 'Failed to add exclusion');

            }

        } catch (error) {

            console.error('Error adding exclusion:', error);

            toast.error('Failed to add exclusion');

        }

    };



    // Add custom exclusion from search input

    const handleAddCustomExclusion = async () => {

        const input = customExclusionInput.trim();

        if (!input) {

            toast.error('Please enter a custom exclusion');

            return;

        }



        if (input.length < 3) {

            toast.error('Custom exclusion must be at least 3 characters');

            return;

        }



        if (input.length > 100) {

            toast.error('Custom exclusion must be less than 100 characters');

            return;

        }



        const currentCustomExclusions = formData.customExclusions || [];



        // Check if already exists in local state

        if (currentCustomExclusions.includes(input)) {

            toast.error('This custom exclusion already exists');

            return;

        }



        try {

            // Call backend API to create exclusion in database

            const response = await apiVendor.createExclusion({

                name: input,

                description: null

            });



            if (response.success) {

                // Handle both new creation and existing exclusion

                if (response.isExisting) {

                    toast.success('Exclusion already exists and has been selected');

                } else {

                    toast.success('Custom exclusion added and saved to database');

                }



                // Add to local state

                const updatedCustomExclusions = [...currentCustomExclusions, input];

                updateField('customExclusions', updatedCustomExclusions);

                setCustomExclusionInput('');



                // Refresh available exclusions to include the new one

                const exclusionsResponse = await apiVendor.getExclusions();

                if (exclusionsResponse.success) {

                    setAvailableExclusions(exclusionsResponse.data || []);

                }

            } else {

                toast.error(response.message || 'Failed to save exclusion to database');

            }

        } catch (error) {

            console.error('Error creating exclusion:', error);

            toast.error('Failed to save exclusion to database');

        }

    };



    // Get filtered inclusions based on search

    const getFilteredInclusions = () => {

        if (!customInclusionInput.trim()) {

            return availableInclusions.slice(0, 5);

        }

        return inclusionSearchResults;

    };



    // Get filtered exclusions based on search

    const getFilteredExclusions = () => {

        if (!customExclusionInput.trim()) {

            return availableExclusions.slice(0, 5);

        }

        return exclusionSearchResults;

    };



    const filteredInclusions = getFilteredInclusions();

    const filteredExclusions = getFilteredExclusions();

    const hasInclusionSearchResults = customInclusionInput.trim() && filteredInclusions.length > 0;

    const shouldShowAddNewInclusion = customInclusionInput.trim() && filteredInclusions.length === 0 && !inclusionSearchLoading;

    const hasExclusionSearchResults = customExclusionInput.trim() && filteredExclusions.length > 0;

    const shouldShowAddNewExclusion = customExclusionInput.trim() && filteredExclusions.length === 0 && !exclusionSearchLoading;



    // Get inclusion status

    const getInclusionStatus = () => {

        const totalInclusions = [

            ...(formData.selectedInclusions || []),

            ...(formData.customInclusions || [])

        ].filter(item => item && item.toString().trim() !== '');



        if (totalInclusions.length > 0) {

            return { status: 'Complete', color: 'bg-green-100 text-green-800' };

        }

        return { status: 'Required', color: 'bg-red-100 text-red-600' };

    };



    // Group inclusions by category

    const groupedInclusions = availableInclusions.reduce((acc, inclusion) => {

        const category = inclusion.category || 'Other';

        if (!acc[category]) {

            acc[category] = [];

        }

        acc[category].push(inclusion);

        return acc;

    }, {});



    // Get selected inclusion details for display

    const getSelectedInclusionDetails = () => {

        const selectedIds = formData.selectedInclusions || [];

        return availableInclusions.filter(inclusion => selectedIds.includes(inclusion.id));

    };



    const selectedInclusionDetails = getSelectedInclusionDetails();

    const totalInclusions = selectedInclusionDetails.length + (formData.customInclusions?.length || 0);



    if (loading) {

        return (

            <Card>

                <CardHeader>

                    <CardTitle className="flex items-center gap-2">

                        <Package className="h-5 w-5" />

                        Trek Inclusions

                    </CardTitle>

                </CardHeader>

                <CardContent>

                    <div className="flex items-center justify-center py-8">

                        <div className="text-center">

                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>

                            <p className="text-sm text-gray-500 mt-2">Loading inclusions...</p>

                        </div>

                    </div>

                </CardContent>

            </Card>

        );

    }



    return (

        <div className="space-y-8">

            {/* Validation Error Alert */}
            {validationErrors.inclusions && (

                <Alert className="border-red-200 bg-red-50">

                    <AlertCircle className="h-4 w-4 text-red-600" />

                    <AlertDescription className="text-red-800">

                        <p>{validationErrors.inclusions}</p>

                    </AlertDescription>

                </Alert>

            )}

            {/* BUG FIX: Added validation to ensure Exclusions field is
                required before trek creation is allowed. Trek creation is
                now blocked if Exclusions are empty. */}
            {validationErrors.exclusions && (

                <Alert className="border-red-200 bg-red-50">

                    <AlertCircle className="h-4 w-4 text-red-600" />

                    <AlertDescription className="text-red-800">

                        <p>{validationErrors.exclusions}</p>

                    </AlertDescription>

                </Alert>

            )}



            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Inclusions Card */}

                <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">

                    <CardHeader>

                        <CardTitle className="text-lg text-green-800 flex items-center gap-2">

                            ✅ Inclusions

                        </CardTitle>

                    </CardHeader>

                    <CardContent>

                        <div className="space-y-4">

                            {/* Popular Inclusions - always show */}

                            <div>

                                <Label className="text-sm font-semibold text-green-800 mb-3 block">

                                    Popular Inclusions

                                </Label>

                                <div className="grid grid-cols-1 gap-2">

                                    {availableInclusions.slice(0, 5).map((inclusion) => (

                                        <div key={inclusion.id} className="flex items-center space-x-2">

                                            <Checkbox

                                                id={`inc-${inclusion.id}`}

                                                checked={formData.selectedInclusions?.includes(inclusion.id) || false}

                                                onCheckedChange={(checked) => handleInclusionSelect(inclusion.id, checked)}

                                            />

                                            <Label

                                                htmlFor={`inc-${inclusion.id}`}

                                                className="text-sm cursor-pointer"

                                            >

                                                {inclusion.name}

                                            </Label>

                                        </div>

                                    ))}

                                </div>

                            </div>



                            {/* Search and Add Inclusions */}

                            <div className="pt-4 border-t border-green-200">

                                <div className="flex items-center justify-between mb-3">

                                    <Label className="text-sm font-semibold text-green-800">

                                        Search & Add Inclusions

                                    </Label>

                                    <Button

                                        type="button"

                                        size="sm"

                                        className="bg-green-600 hover:bg-green-700"

                                        onClick={() => setShowInclusionModal(true)}

                                    >

                                        <Plus className="h-4 w-4 mr-1" />

                                        Add New

                                    </Button>

                                </div>

                                <div className="relative">

                                    <div className="relative inclusion-search">

                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />

                                        <Input

                                            placeholder="Search inclusions..."

                                            className="pl-10 border-2 focus:border-green-500"

                                            value={customInclusionInput}

                                            onChange={(e) => setCustomInclusionInput(e.target.value)}

                                            onKeyPress={(e) => {

                                                if (e.key === 'Enter') {

                                                    e.preventDefault();

                                                    handleAddCustomInclusion();

                                                }

                                            }}

                                        />

                                    </div>



                                    {/* Search Results - show below the input */}

                                    {customInclusionInput.trim() && (

                                        <div className="mt-3">

                                            <Label className="text-sm font-semibold text-green-800 mb-2 block">

                                                Search Results

                                            </Label>

                                            <div className="grid grid-cols-1 gap-2">

                                                {inclusionSearchLoading ? (

                                                    <div className="text-sm text-gray-500 italic">

                                                        Searching inclusions...

                                                    </div>

                                                ) : filteredInclusions.length > 0 ? filteredInclusions.map((inclusion) => (

                                                    <div key={inclusion.id} className="flex items-center space-x-2">

                                                        <Checkbox

                                                            id={`search-inc-${inclusion.id}`}

                                                            checked={formData.selectedInclusions?.includes(inclusion.id) || false}

                                                            onCheckedChange={(checked) => {

                                                                handleInclusionSelect(inclusion.id, checked);

                                                                // Ensure the selected inclusion is in availableInclusions
                                                                if (checked) {
                                                                    const inclusionExists = availableInclusions.find(inc => inc.id === inclusion.id);
                                                                    if (!inclusionExists) {
                                                                        setAvailableInclusions(prev => [...prev, inclusion]);
                                                                    }
                                                                    setCustomInclusionInput('');
                                                                }

                                                            }}

                                                        />

                                                        <Label

                                                            htmlFor={`search-inc-${inclusion.id}`}

                                                            className="text-sm cursor-pointer"

                                                        >

                                                            {inclusion.name}

                                                        </Label>

                                                    </div>

                                                )) : (

                                                    <div className="text-sm text-gray-500">

                                                        No inclusions found for "{customInclusionInput}"

                                                    </div>

                                                )}

                                            </div>

                                        </div>

                                    )}



                                    {/* Add New Inclusion Button - only show when no search results found */}

                                    {shouldShowAddNewInclusion && (

                                        <div className="mt-2 p-3 border border-dashed border-green-300 rounded-md bg-green-50">

                                            <p className="text-sm text-green-700 mb-2">

                                                No inclusion found for "{customInclusionInput}"

                                            </p>

                                            <Button

                                                type="button"

                                                size="sm"

                                                className="bg-green-600 hover:bg-green-700"

                                                onClick={handleAddCustomInclusion}

                                            >

                                                Add New Inclusion

                                            </Button>

                                        </div>

                                    )}



                                    {/* Show message when search results exist */}

                                    {hasInclusionSearchResults && (

                                        <div className="mt-2 p-2 border border-green-300 rounded-md bg-green-50">

                                            <p className="text-sm text-green-700">

                                                Found {filteredInclusions.length} inclusion{filteredInclusions.length !== 1 ? 's' : ''} matching "{customInclusionInput}"

                                            </p>

                                        </div>

                                    )}

                                </div>

                            </div>



                            {/* Selected Inclusions */}

                            <div>

                                <Label className="text-sm font-medium text-green-800 mb-2 block">

                                    Selected Inclusions ({selectedInclusionDetails.length + (formData.customInclusions?.length || 0)})

                                </Label>

                                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">

                                    {selectedInclusionDetails.length === 0 && (formData.customInclusions?.length || 0) === 0 && (

                                        <p className="text-sm text-gray-500 italic">

                                            No inclusions selected

                                        </p>

                                    )}

                                    {selectedInclusionDetails.map(inclusion => (

                                        <div key={inclusion.id} className="rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 bg-green-100 text-green-800 flex items-center gap-1">

                                            <span>{inclusion.name}</span>

                                            <Button

                                                type="button"

                                                size="sm"

                                                variant="ghost"

                                                className="h-4 w-4 p-0 hover:bg-transparent"

                                                onClick={() => handleInclusionSelect(inclusion.id, false)}

                                            >

                                                <X className="h-3 w-3" />

                                            </Button>

                                        </div>

                                    ))}

                                    {(formData.customInclusions || []).map((custom, index) => (

                                        <div key={`custom-${index}`} className="rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 bg-green-100 text-green-800 flex items-center gap-1">

                                            <span>{custom}</span>

                                            <Button

                                                type="button"

                                                size="sm"

                                                variant="ghost"

                                                className="h-4 w-4 p-0 hover:bg-transparent"

                                                onClick={() => handleRemoveCustomInclusion(index)}

                                            >

                                                <X className="h-3 w-3" />

                                            </Button>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        </div>

                    </CardContent>

                </Card>



                {/* Exclusions Card - Simplified since we mainly use inclusions */}

                <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-pink-50">

                    <CardHeader>

                        <CardTitle className="text-lg text-red-800 flex items-center gap-2">

                            ❌ Exclusions

                        </CardTitle>

                    </CardHeader>

                    <CardContent>

                        <div className="space-y-4">

                            {/* Popular Exclusions - always show */}

                            <div>

                                <div className="mb-3">

                                    <Label className="text-sm font-semibold text-red-800">

                                        Popular Exclusions

                                    </Label>

                                </div>

                                <div className="grid grid-cols-1 gap-2">

                                    {availableExclusions.slice(0, 5).map((exclusion) => (

                                        <div key={exclusion.id} className="flex items-center space-x-2">

                                            <Checkbox

                                                id={`exc-${exclusion.id}`}

                                                checked={formData.customExclusions?.includes(exclusion.name) || false}

                                                onCheckedChange={(checked) => {

                                                    const currentExclusions = formData.customExclusions || [];

                                                    if (checked) {

                                                        updateField('customExclusions', [...currentExclusions, exclusion.name]);

                                                    } else {

                                                        updateField('customExclusions', currentExclusions.filter(item => item !== exclusion.name));

                                                    }

                                                }}

                                            />

                                            <Label

                                                htmlFor={`exc-${exclusion.id}`}

                                                className="text-sm cursor-pointer"

                                            >

                                                {exclusion.name}

                                            </Label>

                                        </div>

                                    ))}

                                </div>

                            </div>



                            {/* Search and Add Exclusions */}

                            <div className="pt-4 border-t border-red-200">

                                <div className="flex items-center justify-between mb-3">

                                    <Label className="text-sm font-semibold text-red-800">

                                        Search & Add Exclusions

                                    </Label>

                                    <Button

                                        type="button"

                                        size="sm"

                                        className="bg-red-600 hover:bg-red-700"

                                        onClick={() => setShowExclusionModal(true)}

                                    >

                                        <Plus className="h-4 w-4 mr-1" />

                                        Add New

                                    </Button>

                                </div>

                                <div className="relative">

                                    <div className="relative exclusion-search">

                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />

                                        <Input

                                            placeholder="Search exclusions..."

                                            className="pl-10 border-2 focus:border-red-500"

                                            value={customExclusionInput}

                                            onChange={(e) => setCustomExclusionInput(e.target.value)}

                                            onKeyPress={(e) => {

                                                if (e.key === 'Enter') {

                                                    e.preventDefault();

                                                    handleAddCustomExclusion();

                                                }

                                            }}

                                        />

                                    </div>



                                    {/* Search Results - show below the input */}

                                    {customExclusionInput.trim() && (

                                        <div className="mt-3">

                                            <Label className="text-sm font-semibold text-red-800 mb-2 block">

                                                Search Results

                                            </Label>

                                            <div className="grid grid-cols-1 gap-2">

                                                {exclusionSearchLoading ? (

                                                    <div className="text-sm text-gray-500 italic">

                                                        Searching exclusions...

                                                    </div>

                                                ) : filteredExclusions.length > 0 ? filteredExclusions.map((exclusion) => (

                                                    <div key={exclusion.id} className="flex items-center space-x-2">

                                                        <Checkbox

                                                            id={`search-exc-${exclusion.id}`}

                                                            checked={formData.customExclusions?.includes(exclusion.name) || false}

                                                            onCheckedChange={(checked) => {

                                                                const currentExclusions = formData.customExclusions || [];

                                                                if (checked) {

                                                                    updateField('customExclusions', [...currentExclusions, exclusion.name]);

                                                                    // Clear search input when item is selected

                                                                    setCustomExclusionInput('');

                                                                } else {

                                                                    updateField('customExclusions', currentExclusions.filter(item => item !== exclusion.name));

                                                                }

                                                            }}

                                                        />

                                                        <Label

                                                            htmlFor={`search-exc-${exclusion.id}`}

                                                            className="text-sm cursor-pointer"

                                                        >

                                                            {exclusion.name}

                                                        </Label>

                                                    </div>

                                                )) : (

                                                    <div className="text-sm text-gray-500">

                                                        No exclusions found for "{customExclusionInput}"

                                                    </div>

                                                )}

                                            </div>

                                        </div>

                                    )}



                                    {/* Add New Exclusion Button - only show when no search results found */}

                                    {shouldShowAddNewExclusion && (

                                        <div className="mt-2 p-3 border border-dashed border-red-300 rounded-md bg-red-50">

                                            <p className="text-sm text-red-700 mb-2">

                                                No exclusion found for "{customExclusionInput}"

                                            </p>

                                            <Button

                                                type="button"

                                                size="sm"

                                                className="bg-red-600 hover:bg-red-700"

                                                onClick={handleAddCustomExclusion}

                                            >

                                                Add New Exclusion

                                            </Button>

                                        </div>

                                    )}



                                    {/* Show message when search results exist */}

                                    {hasExclusionSearchResults && (

                                        <div className="mt-2 p-2 border border-green-300 rounded-md bg-green-50">

                                            <p className="text-sm text-green-700">

                                                Found {filteredExclusions.length} exclusion{filteredExclusions.length !== 1 ? 's' : ''} matching "{customExclusionInput}"

                                            </p>

                                        </div>

                                    )}

                                </div>

                            </div>



                            {/* Selected Exclusions */}

                            <div>

                                <Label className="text-sm font-medium text-red-800 mb-2 block">

                                    Selected Exclusions ({formData.customExclusions?.length || 0})

                                </Label>

                                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">

                                    {!formData.customExclusions?.length && (

                                        <p className="text-sm text-gray-500 italic">

                                            No exclusions selected

                                        </p>

                                    )}

                                    {(formData.customExclusions || []).map((exclusion, index) => (

                                        <div key={index} className="rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent hover:bg-primary/80 bg-red-100 text-red-800 flex items-center gap-1">

                                            <span>{exclusion}</span>

                                            <Button

                                                type="button"

                                                size="sm"

                                                variant="ghost"

                                                className="h-4 w-4 p-0 hover:bg-transparent"

                                                onClick={() => {

                                                    const currentExclusions = formData.customExclusions || [];

                                                    updateField('customExclusions', currentExclusions.filter((_, i) => i !== index));

                                                }}

                                            >

                                                <X className="h-3 w-3" />

                                            </Button>

                                        </div>

                                    ))}

                                </div>

                            </div>

                        </div>

                    </CardContent>

                </Card>



            </div>



            {/* Inclusion Modal */}

            {showInclusionModal && (

                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">

                        <div className="flex justify-between items-center mb-4">

                            <h3 className="text-lg font-semibold">Add New Inclusion</h3>

                            <Button

                                type="button"

                                variant="ghost"

                                size="sm"

                                onClick={() => {

                                    setShowInclusionModal(false);

                                    setNewInclusion('');

                                }}

                            >

                                <X className="h-4 w-4" />

                            </Button>

                        </div>



                        <div className="space-y-4">

                            <div>

                                <Label htmlFor="new-inclusion" className="text-sm font-medium">

                                    Inclusion Name *

                                </Label>

                                <Input

                                    id="new-inclusion"

                                    type="text"

                                    placeholder="e.g., Meals, Accommodation, Transport"

                                    value={newInclusion}

                                    onChange={(e) => setNewInclusion(e.target.value)}

                                    className="mt-1"

                                    onKeyPress={(e) => {

                                        if (e.key === 'Enter') {

                                            e.preventDefault();

                                            handleModalInclusionAdd();

                                        }

                                    }}

                                />

                            </div>

                        </div>



                        <div className="flex justify-end gap-3 mt-6">

                            <Button

                                type="button"

                                variant="outline"

                                onClick={() => {

                                    setShowInclusionModal(false);

                                    setNewInclusion('');

                                }}

                            >

                                Cancel

                            </Button>

                            <Button

                                type="button"

                                onClick={handleModalInclusionAdd}

                                className="bg-green-600 hover:bg-green-700"

                            >

                                Add Inclusion

                            </Button>

                        </div>

                    </div>

                </div>

            )}



            {/* Exclusion Modal */}

            {showExclusionModal && (

                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

                    <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">

                        <div className="flex justify-between items-center mb-4">

                            <h3 className="text-lg font-semibold">Add New Exclusion</h3>

                            <Button

                                type="button"

                                variant="ghost"

                                size="sm"

                                onClick={() => {

                                    setShowExclusionModal(false);

                                    setNewExclusion('');

                                }}

                            >

                                <X className="h-4 w-4" />

                            </Button>

                        </div>



                        <div className="space-y-4">

                            <div>

                                <Label htmlFor="new-exclusion" className="text-sm font-medium">

                                    Exclusion Name *

                                </Label>

                                <Input

                                    id="new-exclusion"

                                    type="text"

                                    placeholder="e.g., Personal expenses, Tips, Insurance"

                                    value={newExclusion}

                                    onChange={(e) => setNewExclusion(e.target.value)}

                                    className="mt-1"

                                    onKeyPress={(e) => {

                                        if (e.key === 'Enter') {

                                            e.preventDefault();

                                            handleModalExclusionAdd();

                                        }

                                    }}

                                />

                            </div>

                        </div>



                        <div className="flex justify-end gap-3 mt-6">

                            <Button

                                type="button"

                                variant="outline"

                                onClick={() => {

                                    setShowExclusionModal(false);

                                    setNewExclusion('');

                                }}

                            >

                                Cancel

                            </Button>

                            <Button

                                type="button"

                                onClick={handleModalExclusionAdd}

                                className="bg-red-600 hover:bg-red-700"

                            >

                                Add Exclusion

                            </Button>

                        </div>

                    </div>

                </div>

            )}

        </div>

    );

};



export default InclusionsSection;