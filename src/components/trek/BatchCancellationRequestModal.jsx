import { useState } from "react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, XCircle, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiVendor } from "@/lib/api";

const BatchCancellationRequestModal = ({
    isOpen,
    onOpenChange,
    record,
    onSuccess,
}) => {
    const [reason, setReason] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    // BUG FIX #30: Check if trek is within 7 days of departure
    const canRequestCancellation = () => {
        if (!record?.startDate) return false;
        
        const now = new Date();
        const departureDate = new Date(record.startDate);
        const daysUntilDeparture = Math.ceil((departureDate - now) / (1000 * 60 * 60 * 24));
        
        return daysUntilDeparture > 7;
    };

    const getDaysUntilDeparture = () => {
        if (!record?.startDate) return 0;
        const now = new Date();
        const departureDate = new Date(record.startDate);
        return Math.ceil((departureDate - now) / (1000 * 60 * 60 * 24));
    };

    const handleSubmit = async () => {
        if (!reason.trim()) {
            toast.error("Please provide a reason for the cancellation request");
            return;
        }

        if (reason.trim().length < 10) {
            toast.error("Please provide a more detailed reason (minimum 10 characters)");
            return;
        }

        try {
            setIsSubmitting(true);

            const response = await apiVendor.requestBatchCancellation(record.batchId, {
                reason: reason.trim(),
                recordDetails: {
                    serviceName: record.serviceName,
                    startDate: record.startDate,
                    endDate: record.endDate,
                    totalBookings: record.totalBookings,
                },
            });

            if (response.success) {
                toast.success("Batch cancellation request sent successfully!");
                setReason("");
                onOpenChange(false);
                if (onSuccess) onSuccess();
            } else {
                throw new Error(response.message || "Failed to send cancellation request");
            }
        } catch (error) {
            console.error("Error submitting batch cancellation request:", error);
            toast.error(error.message || "Failed to send cancellation request");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        if (!isSubmitting) {
            setReason("");
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-red-600">
                        <XCircle className="h-5 w-5" />
                        Request Batch Cancellation
                    </DialogTitle>
                    <DialogDescription>
                        Submit a request to admin for batch cancellation. This action requires admin approval.
                    </DialogDescription>
                </DialogHeader>

                {record && (
                    <div className="space-y-4">
                        {/* Record Information */}
                        <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                            <div className="flex justify-between items-start">
                                <span className="text-sm font-medium text-gray-600">TBR ID:</span>
                                <Badge variant="outline" className="font-mono">
                                    {record.tbrId}
                                </Badge>
                            </div>
                            <div className="flex justify-between items-start">
                                <span className="text-sm font-medium text-gray-600">Service:</span>
                                <span className="text-sm text-right max-w-[200px] break-words">
                                    {record.serviceName}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-medium text-gray-600">Total Bookings:</span>
                                <Badge variant="secondary">
                                    {record.totalBookings || 0}
                                </Badge>
                            </div>
                        </div>

                        {/* Warning Alert */}
                        <Alert className="border-yellow-200 bg-yellow-50">
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                            <AlertDescription className="text-yellow-800">
                                This request will be sent to admin for approval. If approved, all bookings for this batch will be cancelled and customers will be notified.
                            </AlertDescription>
                        </Alert>

                        {/* BUG FIX #30: Show warning if trek is within 7 days */}
                        {!canRequestCancellation() && (
                            <Alert className="border-red-200 bg-red-50">
                                <AlertTriangle className="h-4 w-4 text-red-600" />
                                <AlertDescription className="text-red-800">
                                    Batch cancellation cannot be requested within 7 days of departure. Days remaining: {getDaysUntilDeparture()}
                                </AlertDescription>
                            </Alert>
                        )}

                            {/* Reason Input */}
                        <div className="space-y-2">
                            {/* BUGFIX [TBR-6]: Added maxLength={500} enforcement on cancellation reason textarea. */}
                            <Label htmlFor="cancellation-reason" className="text-sm font-medium">
                                Cancellation Reason <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                id="cancellation-reason"
                                placeholder="Please provide a detailed reason for requesting batch cancellation..."
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                rows={4}
                                disabled={isSubmitting}
                                className="resize-none"
                                maxLength={500}
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>Minimum 10 characters required</span>
                                <span>{reason.length}/500</span>
                            </div>
                        </div>
                    </div>
                )}

                <DialogFooter className="gap-2">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !reason.trim() || reason.trim().length < 10 || !canRequestCancellation()}
                        className="bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                        title={!canRequestCancellation() ? `Cannot cancel within 7 days of departure (${getDaysUntilDeparture()} days remaining)` : ""}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Submitting...
                            </>
                        ) : !canRequestCancellation() ? (
                            "Cannot Cancel (Within 7 Days)"
                        ) : (
                            "Submit Request"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default BatchCancellationRequestModal;