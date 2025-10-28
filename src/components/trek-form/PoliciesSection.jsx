import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Shield, FileText, AlertTriangle, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { useTrekForm } from '@/contexts/TrekFormContext';
import { useTrekFormValidation } from '@/hooks/useTrekFormValidation';
import { apiVendor } from '@/lib/api';
import { toast } from 'sonner';

const PoliciesSection = () => {
    const { formData, updateField, validationErrors } = useTrekForm();
    const { validateTextArea } = useTrekFormValidation();
    
    // Local state
    const [cancellationPolicies, setCancellationPolicies] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Fetch cancellation policies on mount
    useEffect(() => {
        const fetchCancellationPolicies = async () => {
            try {
                setLoading(true);
                const response = await apiVendor.getCancellationPolicies();
                if (response.success) {
                    setCancellationPolicies(response.data || []);
                }
            } catch (error) {
                console.error('Error fetching cancellation policies:', error);
                toast.error('Failed to load cancellation policies');
            } finally {
                setLoading(false);
            }
        };

        fetchCancellationPolicies();
    }, []);

    // Initialize policies if not set
    useEffect(() => {
        if (!formData.trekking_rules) {
            updateField('trekking_rules', '');
        }
        if (!formData.emergency_protocols) {
            updateField('emergency_protocols', '');
        }
        if (!formData.organizer_notes) {
            updateField('organizer_notes', '');
        }
    }, [formData, updateField]);

    // Auto-deselect Flexible Policy if price exceeds ₹8,000
    useEffect(() => {
        const basePrice = parseFloat(formData.base_price) || 0;
        const selectedPolicyId = formData.cancellation_policy_id;

        if (basePrice > 8000 && selectedPolicyId) {
            const selectedPolicy = cancellationPolicies.find(
                policy => policy.id.toString() === selectedPolicyId
            );

            // If Flexible Policy is selected and price > 8000, deselect it
            if (selectedPolicy && selectedPolicy.title === "Flexible Policy") {
                updateField('cancellation_policy_id', '');
                toast.warning('Flexible Policy has been deselected as the base price exceeds ₹8,000. Please select Standard or Strict Policy.');
            }
        }
    }, [formData.base_price, formData.cancellation_policy_id, cancellationPolicies, updateField]);

    // Handle policy field changes with validation
    const handlePolicyChange = (field, value) => {
        // Real-time length validation (but allow typing)
        if (value.length > 1000) {
            toast.error(`${field.replace('_', ' ')} must be less than 1000 characters`);
            return;
        }
        
        updateField(field, value);
    };

    // Handle cancellation policy selection
    const handleCancellationPolicyChange = (value) => {
        updateField('cancellation_policy_id', value);
    };

    // Get selected cancellation policy details
    const getSelectedPolicyDetails = () => {
        if (!formData.cancellation_policy_id) return null;
        return cancellationPolicies.find(policy => 
            policy.id.toString() === formData.cancellation_policy_id
        );
    };

    // Calculate policies completion status
    const getPoliciesStatus = () => {
        const hasRules = formData.trekking_rules?.trim().length >= 10;
        const hasProtocols = formData.emergency_protocols?.trim().length >= 10;
        const hasCancellation = formData.cancellation_policy_id;
        
        const completedCount = [hasRules, hasProtocols, hasCancellation].filter(Boolean).length;
        
        if (completedCount === 3) {
            return { status: 'Complete', color: 'bg-green-100 text-green-800', count: '3/3' };
        } else if (completedCount > 0) {
            return { status: 'Incomplete', color: 'bg-yellow-100 text-yellow-800', count: `${completedCount}/3` };
        }
        return { status: 'Required', color: 'bg-red-100 text-red-600', count: '0/3' };
    };

    const policiesStatus = getPoliciesStatus();
    const selectedPolicy = getSelectedPolicyDetails();

    // Check if base price exceeds ₹8,000 limit for Flexible Policy
    const basePrice = parseFloat(formData.base_price) || 0;
    const basePriceExceedsLimit = basePrice > 8000;

    if (loading) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Shield className="h-5 w-5" />
                        Policies & Guidelines
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
                            <p className="text-sm text-gray-500">Loading policies...</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="space-y-6">
            {/* Main Policies Card with Red Theme */}
            <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-pink-50">
                <CardHeader>
                    <CardTitle className="text-lg text-red-800 flex items-center gap-2">
                        <Shield className="h-5 w-5 text-red-600" />
                        Trek Policies
                    </CardTitle>
                    <p className="text-sm text-red-700 mt-2">
                        Set important policies and guidelines for your trek
                    </p>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Cancellation Policy Selection */}
                    <div>
                        <Label className="text-sm font-semibold text-red-800 mb-3 block">
                            Cancellation Policy *
                        </Label>
                        {loading ? (
                            <div className="flex items-center gap-2">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Loading cancellation policies...</span>
                            </div>
                        ) : cancellationPolicies.length === 0 ? (
                            <div className="text-gray-500 text-sm">
                                No cancellation policies available
                            </div>
                        ) : (
                            <RadioGroup
                                value={formData.cancellation_policy_id?.toString() || ''}
                                onValueChange={handleCancellationPolicyChange}
                                className="space-y-3"
                            >
                                {cancellationPolicies.map(policy => {
                                    const isFlexible = policy.title === "Flexible Policy";
                                    const shouldDisable = isFlexible && basePriceExceedsLimit;

                                    return (
                                        <div key={policy.id}>
                                            <div className="flex items-start space-x-3">
                                                <RadioGroupItem
                                                    value={policy.id.toString()}
                                                    id={`policy-${policy.id}`}
                                                    disabled={shouldDisable}
                                                />
                                                <div className="flex-1">
                                                    <Label
                                                        htmlFor={`policy-${policy.id}`}
                                                        className={`text-sm font-medium cursor-pointer ${
                                                            shouldDisable
                                                                ? 'text-gray-400 cursor-not-allowed'
                                                                : 'text-red-800'
                                                        }`}
                                                    >
                                                        {policy.title}
                                                    </Label>
                                                    <p className={`text-xs mt-1 ${
                                                        shouldDisable ? 'text-gray-400' : 'text-red-700'
                                                    }`}>
                                                        {policy.description}
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Warning message for disabled Flexible Policy */}
                                            {shouldDisable && (
                                                <Alert variant="destructive" className="mt-2 ml-7">
                                                    <AlertCircle className="h-4 w-4" />
                                                    <AlertTitle>Policy Not Available</AlertTitle>
                                                    <AlertDescription>
                                                        Flexible Policy is not available for treks priced above ₹8,000.
                                                        Current price: ₹{basePrice.toLocaleString('en-IN')}.
                                                        Please select Standard Policy or reduce the base price to ₹8,000 or below.
                                                    </AlertDescription>
                                                </Alert>
                                            )}
                                        </div>
                                    );
                                })}
                            </RadioGroup>
                        )}
                        
                        {selectedPolicy && (
                            <div className="mt-3 bg-white p-3 rounded-lg border border-red-200">
                                <h4 className="text-sm font-semibold text-red-800 mb-2">{selectedPolicy.title}</h4>
                                <p className="text-xs text-red-700 mb-2">{selectedPolicy.description}</p>
                                {selectedPolicy.descriptionPoints && (
                                    <div className="space-y-1">
                                        <p className="text-xs font-medium text-red-800">Policy Terms:</p>
                                        <ul className="text-xs text-red-700 space-y-1">
                                            {selectedPolicy.descriptionPoints.map((point, index) => (
                                                <li key={index} className="flex items-start gap-1">
                                                    <span>•</span>
                                                    <span>{point}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                        
                        {validationErrors.cancellation_policy_id && (
                            <p className="text-sm text-red-500 mt-2">{validationErrors.cancellation_policy_id}</p>
                        )}
                    </div>

                    {/* Trekking Rules - Optional */}
                    <div>
                        <Label className="text-sm font-semibold text-red-800 mb-3 block">
                            Trekking Rules (Optional)
                        </Label>
                        <Textarea
                            placeholder="List important rules and guidelines for participants (e.g., fitness requirements, equipment needed, behavior expectations)..."
                            value={formData.trekking_rules || ''}
                            onChange={(e) => handlePolicyChange('trekking_rules', e.target.value)}
                            rows={4}
                            className={`border-2 focus:border-red-500 ${validationErrors.trekking_rules ? 'border-red-500' : ''}`}
                        />
                        {validationErrors.trekking_rules && (
                            <p className="text-sm text-red-500 mt-2">{validationErrors.trekking_rules}</p>
                        )}
                    </div>

                    {/* Emergency Protocols - Optional */}
                    <div>
                        <Label className="text-sm font-semibold text-red-800 mb-3 block">
                            Emergency Protocols (Optional)
                        </Label>
                        <Textarea
                            placeholder="Describe emergency procedures and safety measures (e.g., medical emergencies, evacuation plans)..."
                            value={formData.emergency_protocols || ''}
                            onChange={(e) => handlePolicyChange('emergency_protocols', e.target.value)}
                            rows={4}
                            className={`border-2 focus:border-red-500 ${validationErrors.emergency_protocols ? 'border-red-500' : ''}`}
                        />
                        {validationErrors.emergency_protocols && (
                            <p className="text-sm text-red-500 mt-2">{validationErrors.emergency_protocols}</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default PoliciesSection;