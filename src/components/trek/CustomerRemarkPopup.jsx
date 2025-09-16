import React, { useState } from "react";
import { toast } from "sonner";
import { X, MessageSquare, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { apiVendor } from "@/lib/api";

const CustomerRemarkPopup = ({ bookingId, customerName, isOpen, onClose, onSuccess }) => {
    const [remark, setRemark] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!remark.trim()) {
            toast.error("Please enter a remark");
            return;
        }

        try {
            setLoading(true);
            console.log("🔍 Adding customer remark for booking:", bookingId);

            const response = await apiVendor.addCustomerRemark(bookingId, remark.trim());

            if (response.success) {
                toast.success("Customer remark added successfully");
                console.log("✅ Customer remark added:", response.data);
                setRemark("");
                onSuccess?.();
                onClose();
            } else {
                throw new Error(response.message || "Failed to add customer remark");
            }
        } catch (error) {
            console.error("❌ Error adding customer remark:", error);
            toast.error(error.message || "Failed to add customer remark");
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setRemark("");
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b bg-gradient-to-r from-blue-50 to-indigo-50">
                    <div className="flex items-center gap-3">
                        <MessageSquare className="h-6 w-6 text-blue-600" />
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Add Customer Remark
                            </h2>
                            <div className="flex items-center gap-2 mt-1">
                                <User className="h-4 w-4 text-gray-500" />
                                <span className="text-sm text-gray-600 font-medium">
                                    {customerName}
                                </span>
                            </div>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClose}
                        className="h-8 w-8 p-0"
                        disabled={loading}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                {/* Content */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="remark" className="text-sm font-medium text-gray-700">
                            Remark or Review
                        </Label>
                        <Textarea
                            id="remark"
                            value={remark}
                            onChange={(e) => setRemark(e.target.value)}
                            placeholder="Add a remark or review for this customer..."
                            className="min-h-[120px] resize-none"
                            maxLength={1000}
                            disabled={loading}
                            required
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Please provide your feedback or remarks</span>
                            <span>{remark.length}/1000</span>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading || !remark.trim()}
                            className="bg-blue-600 hover:bg-blue-700"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                    Submitting...
                                </div>
                            ) : (
                                "Submit Remark"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerRemarkPopup;