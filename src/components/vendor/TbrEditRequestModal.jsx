import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";
import { Calendar, User, DollarSign, Home, AlertCircle } from "lucide-react";

const TbrEditRequestModal = ({ isOpen, onOpenChange, batchData, onSuccess }) => {
    const [requestType, setRequestType] = useState("");
    const [requestedValues, setRequestedValues] = useState({});
    const [reason, setReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Don't render if batchData is null
    if (!batchData) {
        return null;
    }

    const handleSubmit = async () => {
        if (!requestType || !reason.trim()) {
            toast.error("Please fill in all required fields");
            return;
        }

        if (reason.trim().length < 10) {
            toast.error("Reason must be at least 10 characters long");
            return;
        }

        // Validate requested values based on request type
        if (!validateRequestedValues()) {
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await apiVendor.submitTbrChangeRequest(batchData.id, {
                request_type: requestType,
                current_values: getCurrentValues(),
                requested_values: requestedValues,
                reason: reason.trim()
            });

            if (response.success) {
                toast.success("Change request submitted successfully!");
                onOpenChange(false);
                if (onSuccess) onSuccess();
                resetForm();
            } else {
                throw new Error(response.message || "Failed to submit change request");
            }
        } catch (error) {
            console.error("Error submitting TBR change request:", error);
            toast.error(error.message || "Failed to submit change request");
        } finally {
            setIsSubmitting(false);
        }
    };

    const validateRequestedValues = () => {
        switch (requestType) {
            case 'captain':
                if (!requestedValues.captain_name?.trim()) {
                    toast.error("Please enter the new captain name");
                    return false;
                }
                break;
            case 'dates':
                if (!requestedValues.start_date || !requestedValues.end_date) {
                    toast.error("Please select both start and end dates");
                    return false;
                }
                if (new Date(requestedValues.start_date) >= new Date(requestedValues.end_date)) {
                    toast.error("End date must be after start date");
                    return false;
                }
                break;
            case 'pricing':
                if (!requestedValues.price || parseFloat(requestedValues.price) <= 0) {
                    toast.error("Please enter a valid price");
                    return false;
                }
                break;
            case 'accommodations':
                if (!requestedValues.accommodation_details?.trim()) {
                    toast.error("Please describe the accommodation changes");
                    return false;
                }
                break;
            case 'other':
                if (!requestedValues.description?.trim()) {
                    toast.error("Please describe the requested changes");
                    return false;
                }
                break;
        }
        return true;
    };

    const getCurrentValues = () => {
        switch (requestType) {
            case 'captain':
                return { 
                    captain_id: batchData.captain_id, 
                    captain_name: batchData.captain?.name || "Not assigned" 
                };
            case 'dates':
                return { 
                    start_date: batchData.start_date, 
                    end_date: batchData.end_date 
                };
            case 'pricing':
                return { 
                    price: batchData.price 
                };
            case 'accommodations':
                return { 
                    accommodations: batchData.accommodations || "Not specified" 
                };
            default:
                return {};
        }
    };

    const resetForm = () => {
        setRequestType("");
        setRequestedValues({});
        setReason("");
    };

    const handleClose = () => {
        if (!isSubmitting) {
            resetForm();
            onOpenChange(false);
        }
    };

    const getRequestTypeIcon = (type) => {
        switch (type) {
            case 'captain': return <User className="h-4 w-4" />;
            case 'dates': return <Calendar className="h-4 w-4" />;
            case 'pricing': return <DollarSign className="h-4 w-4" />;
            case 'accommodations': return <Home className="h-4 w-4" />;
            default: return <AlertCircle className="h-4 w-4" />;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return "Not set";
        return new Date(dateString).toLocaleDateString('en-IN');
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <AlertCircle className="h-5 w-5 text-blue-600" />
                        Request TBR Changes
                    </DialogTitle>
                </DialogHeader>
                
                <div className="space-y-6">
                    {/* TBR Info */}
                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h3 className="font-semibold mb-2">TBR Information</h3>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500">TBR ID:</span>
                                <span className="ml-2 font-medium">{batchData?.tbr_id || "N/A"}</span>
                            </div>
                            <div>
                                <span className="text-gray-500">Trek:</span>
                                <span className="ml-2 font-medium">{batchData?.trek?.title || "N/A"}</span>
                            </div>
                            <div>
                                <span className="text-gray-500">Dates:</span>
                                <span className="ml-2 font-medium">
                                    {formatDate(batchData?.start_date)} - {formatDate(batchData?.end_date)}
                                </span>
                            </div>
                            <div>
                                <span className="text-gray-500">Captain:</span>
                                <span className="ml-2 font-medium">{batchData?.captain?.name || "Not assigned"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Change Type Selection */}
                    <div>
                        <Label htmlFor="requestType" className="text-sm font-medium">
                            What would you like to change? *
                        </Label>
                        <Select value={requestType} onValueChange={setRequestType}>
                            <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select change type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="captain">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4" />
                                        Trek Captain
                                    </div>
                                </SelectItem>
                                <SelectItem value="dates">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-4 w-4" />
                                        Trek Dates
                                    </div>
                                </SelectItem>
                                <SelectItem value="accommodations">
                                    <div className="flex items-center gap-2">
                                        <Home className="h-4 w-4" />
                                        Accommodations
                                    </div>
                                </SelectItem>
                                <SelectItem value="pricing">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="h-4 w-4" />
                                        Pricing
                                    </div>
                                </SelectItem>
                                <SelectItem value="other">
                                    <div className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        Other Changes
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Dynamic fields based on request type */}
                    {requestType && (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 mb-3">
                                {getRequestTypeIcon(requestType)}
                                <h3 className="font-semibold">
                                    {requestType.charAt(0).toUpperCase() + requestType.slice(1)} Changes
                                </h3>
                            </div>

                            {requestType === 'captain' && (
                                <div>
                                    <Label htmlFor="captainName" className="text-sm font-medium">
                                        New Captain Name *
                                    </Label>
                                    <Input
                                        id="captainName"
                                        placeholder="Enter captain name"
                                        value={requestedValues.captain_name || ""}
                                        onChange={(e) => setRequestedValues({
                                            ...requestedValues, 
                                            captain_name: e.target.value
                                        })}
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Current: {batchData.captain?.name || "Not assigned"}
                                    </p>
                                </div>
                            )}

                            {requestType === 'dates' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="startDate" className="text-sm font-medium">
                                            New Start Date *
                                        </Label>
                                        <Input
                                            id="startDate"
                                            type="date"
                                            value={requestedValues.start_date || ""}
                                            onChange={(e) => setRequestedValues({
                                                ...requestedValues, 
                                                start_date: e.target.value
                                            })}
                                            className="mt-1"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Current: {formatDate(batchData.start_date)}
                                        </p>
                                    </div>
                                    <div>
                                        <Label htmlFor="endDate" className="text-sm font-medium">
                                            New End Date *
                                        </Label>
                                        <Input
                                            id="endDate"
                                            type="date"
                                            value={requestedValues.end_date || ""}
                                            onChange={(e) => setRequestedValues({
                                                ...requestedValues, 
                                                end_date: e.target.value
                                            })}
                                            className="mt-1"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Current: {formatDate(batchData.end_date)}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {requestType === 'pricing' && (
                                <div>
                                    <Label htmlFor="price" className="text-sm font-medium">
                                        New Price (₹) *
                                    </Label>
                                    <Input
                                        id="price"
                                        type="number"
                                        placeholder="Enter new price"
                                        value={requestedValues.price || ""}
                                        onChange={(e) => setRequestedValues({
                                            ...requestedValues, 
                                            price: e.target.value
                                        })}
                                        className="mt-1"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Current: ₹{batchData?.price || "Not set"}
                                    </p>
                                </div>
                            )}

                            {requestType === 'accommodations' && (
                                <div>
                                    <Label htmlFor="accommodations" className="text-sm font-medium">
                                        Accommodation Changes *
                                    </Label>
                                    <Textarea
                                        id="accommodations"
                                        placeholder="Describe the accommodation changes needed..."
                                        value={requestedValues.accommodation_details || ""}
                                        onChange={(e) => setRequestedValues({
                                            ...requestedValues, 
                                            accommodation_details: e.target.value
                                        })}
                                        rows={3}
                                        className="mt-1"
                                    />
                                </div>
                            )}

                            {requestType === 'other' && (
                                <div>
                                    <Label htmlFor="description" className="text-sm font-medium">
                                        Describe Changes *
                                    </Label>
                                    <Textarea
                                        id="description"
                                        placeholder="Describe what changes you need..."
                                        value={requestedValues.description || ""}
                                        onChange={(e) => setRequestedValues({
                                            ...requestedValues, 
                                            description: e.target.value
                                        })}
                                        rows={3}
                                        className="mt-1"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    {/* Reason */}
                    <div>
                        <Label htmlFor="reason" className="text-sm font-medium">
                            Reason for Change *
                        </Label>
                        <Textarea
                            id="reason"
                            placeholder="Explain why this change is needed (minimum 10 characters)..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={4}
                            className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            {reason.length}/10 characters minimum
                        </p>
                    </div>

                    {/* Warning */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <div className="flex items-start gap-2">
                            <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
                            <div className="text-sm">
                                <p className="font-medium text-yellow-800">Important Notes:</p>
                                <ul className="text-yellow-700 mt-1 space-y-1">
                                    <li>• Changes require admin approval and may take 24-48 hours</li>
                                    <li>• You will be notified once your request is reviewed</li>
                                    <li>• Only submit requests for necessary changes</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-4">
                        <Button 
                            variant="outline" 
                            onClick={handleClose} 
                            disabled={isSubmitting}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button 
                            onClick={handleSubmit} 
                            disabled={isSubmitting || !requestType || reason.length < 10}
                            className="flex-1"
                        >
                            {isSubmitting ? "Submitting..." : "Submit Request"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default TbrEditRequestModal;