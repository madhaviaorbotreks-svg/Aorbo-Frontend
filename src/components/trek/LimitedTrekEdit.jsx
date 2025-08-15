import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { X, Edit, Bed, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { apiVendor } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LimitedTrekEdit = ({ trek, isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        captain_id: "none",
        accommodations: [],
    });
    const [captains, setCaptains] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);

    useEffect(() => {
        if (isOpen && trek) {
            console.log("Trek prop received:", trek);
            console.log("Trek accommodations:", trek.accommodations);
            loadInitialData();
        }
    }, [isOpen, trek]);

    // Debug formData changes
    useEffect(() => {
        console.log("Form data changed:", formData);
        console.log("Accommodations in formData:", formData.accommodations);
    }, [formData]);

    const loadInitialData = async () => {
        try {
            setInitialLoading(true);

            // Load trek captains
            const captainsResponse = await apiVendor.getTrekCaptains();
            if (captainsResponse.success) {
                setCaptains(captainsResponse.data || []);
            }

            // Fetch complete trek data including accommodations
            const trekResponse = await apiVendor.getTrekById(trek.id);
            if (trekResponse.success) {
                const trekData = trekResponse.data;

                console.log("Trek data from API:", trekData);
                console.log(
                    "Accommodations from API:",
                    trekData.accommodations
                );

                // Set initial form data with complete trek information
                setFormData({
                    captain_id: trekData.captain?.id?.toString() || "none",
                    accommodations:
                        trekData.accommodations?.map((acc) => ({
                            night: acc.details?.night || acc.night || 1,
                            location:
                                acc.details?.location || acc.location || "",
                            type: acc.type || "",
                        })) || [],
                });

                console.log("Form data set:", formData);
            } else {
                // Fallback to the trek data passed as prop
                setFormData({
                    captain_id: trek.captain?.id?.toString() || "none",
                    accommodations:
                        trek.accommodations?.map((acc) => ({
                            night: acc.details?.night || acc.night || 1,
                            location:
                                acc.details?.location || acc.location || "",
                            type: acc.type || "",
                        })) || [],
                });
            }
        } catch (error) {
            console.error("Error loading initial data:", error);
            toast.error("Failed to load trek data");

            // Fallback to the trek data passed as prop
            setFormData({
                captain_id: trek.captain?.id?.toString() || "none",
                accommodations:
                    trek.accommodations?.map((acc) => ({
                        night: acc.details?.night || acc.night || 1,
                        location: acc.details?.location || acc.location || "",
                        type: acc.type || "",
                    })) || [],
            });
        } finally {
            setInitialLoading(false);
        }
    };

    const updateAccommodationField = (index, field, value) => {
        setFormData((prev) => ({
            ...prev,
            accommodations: prev.accommodations.map((acc, i) =>
                i === index ? { ...acc, [field]: value } : acc
            ),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (formData.accommodations.some((acc) => !acc.type || !acc.location)) {
            toast.error("Please fill in all accommodation details");
            return;
        }

        setLoading(true);
        try {
            // Update both trek captain and accommodations in a single request
            await apiVendor.updateTrek(trek.id, {
                captain_id:
                    formData.captain_id === "none"
                        ? null
                        : parseInt(formData.captain_id),
                accommodations: formData.accommodations,
            });

            toast.success("Trek updated successfully");
            onSuccess();
            onClose();
        } catch (error) {
            console.error("Error updating trek:", error);
            toast.error("Failed to update trek");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !trek) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <div className="flex items-center gap-3">
                        <Edit className="h-5 w-5 text-blue-600" />
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Edit MTR Record - {trek.mtr_id}
                            </h2>
                            <p className="text-sm text-gray-600">
                                Update trek captain and accommodation details
                                for this record
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="h-8 w-8 p-0"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                {initialLoading ? (
                    <div className="p-6 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading trek data...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-6">
                        {/* Trek Captain Information */}
                        <div className="space-y-4">
                            <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <UserCheck className="h-5 w-5 text-blue-600" />
                                        Assign Trek Captain
                                    </CardTitle>
                                    <p className="text-sm text-gray-600">
                                        Select an experienced trek leader for
                                        this adventure. You can change this
                                        anytime.
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm font-semibold text-gray-700">
                                                Trek Captain Name
                                            </Label>
                                            <Input
                                                value={
                                                    formData.captain_id ===
                                                    "none"
                                                        ? "No Captain Assigned"
                                                        : captains.find(
                                                              (c) =>
                                                                  c.id.toString() ===
                                                                  formData.captain_id
                                                          )?.name || ""
                                                }
                                                className="mt-2 h-12 border-2 focus:border-blue-500"
                                                readOnly
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold text-gray-700">
                                                Trek Captain Contact
                                            </Label>
                                            <Input
                                                value={
                                                    formData.captain_id ===
                                                    "none"
                                                        ? "N/A"
                                                        : captains.find(
                                                              (c) =>
                                                                  c.id.toString() ===
                                                                  formData.captain_id
                                                          )?.phone || ""
                                                }
                                                className="mt-2 h-12 border-2 focus:border-blue-500"
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm font-semibold text-gray-700">
                                            Select Trek Captain
                                        </Label>
                                        <Select
                                            value={formData.captain_id}
                                            onValueChange={(value) =>
                                                setFormData((prev) => ({
                                                    ...prev,
                                                    captain_id: value,
                                                }))
                                            }
                                        >
                                            <SelectTrigger className="mt-2 h-12 border-2 focus:border-blue-500">
                                                <SelectValue placeholder="Choose a trek captain" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">
                                                    No Captain Assigned
                                                </SelectItem>
                                                {captains.map((captain) => (
                                                    <SelectItem
                                                        key={captain.id}
                                                        value={captain.id.toString()}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <span>
                                                                {captain.name}
                                                            </span>
                                                            <span className="text-xs text-gray-500">
                                                                {captain.email}
                                                            </span>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <p className="text-xs text-gray-500 mt-1">
                                            Assign a trek captain to lead this
                                            expedition. Only active captains are
                                            shown.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Accommodation Plan */}
                        <div className="space-y-4">
                            <Card className="border-2 border-teal-200 bg-gradient-to-br from-white to-teal-50">
                                <CardHeader>
                                    <CardTitle className="text-lg flex items-center gap-2">
                                        <Bed className="h-5 w-5 text-teal-600" />
                                        Night-wise Accommodations
                                    </CardTitle>
                                    <p className="text-sm text-gray-600">
                                        Define where customers will stay each
                                        night based on your trek duration.
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {/* Debug info */}
                                    <div className="text-xs text-gray-500 bg-gray-100 p-2 rounded">
                                        Debug:{" "}
                                        {formData.accommodations?.length || 0}{" "}
                                        accommodations loaded
                                    </div>

                                    {formData.accommodations &&
                                    formData.accommodations.length > 0 ? (
                                        <div className="space-y-6">
                                            {formData.accommodations.map(
                                                (accommodation, index) => (
                                                    <Card
                                                        key={index}
                                                        className="border-2 border-teal-200 bg-gradient-to-br from-white to-teal-50"
                                                    >
                                                        <CardHeader>
                                                            <CardTitle className="text-lg flex items-center gap-2">
                                                                <Bed className="h-5 w-5 text-teal-600" />
                                                                Night{" "}
                                                                {
                                                                    accommodation.night
                                                                }{" "}
                                                                Accommodation
                                                            </CardTitle>
                                                        </CardHeader>
                                                        <CardContent>
                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                <div>
                                                                    <Label className="text-sm font-semibold text-gray-700">
                                                                        Location
                                                                        *
                                                                    </Label>
                                                                    <Input
                                                                        placeholder="e.g., Base Camp, Mountain Lodge, Hotel Name"
                                                                        className="mt-2 h-12 border-2 focus:border-teal-500"
                                                                        value={
                                                                            accommodation.location ||
                                                                            ""
                                                                        }
                                                                        onChange={(
                                                                            e
                                                                        ) =>
                                                                            updateAccommodationField(
                                                                                index,
                                                                                "location",
                                                                                e
                                                                                    .target
                                                                                    .value
                                                                            )
                                                                        }
                                                                    />
                                                                </div>
                                                                <div>
                                                                    <Label className="text-sm font-semibold text-gray-700">
                                                                        Accommodation
                                                                        Type *
                                                                    </Label>
                                                                    <Select
                                                                        value={
                                                                            accommodation.type
                                                                        }
                                                                        onValueChange={(
                                                                            value
                                                                        ) =>
                                                                            updateAccommodationField(
                                                                                index,
                                                                                "type",
                                                                                value
                                                                            )
                                                                        }
                                                                    >
                                                                        <SelectTrigger className="mt-2 h-12 border-2 focus:border-teal-500">
                                                                            <SelectValue placeholder="Select accommodation type" />
                                                                        </SelectTrigger>
                                                                        <SelectContent>
                                                                            <SelectItem value="none">
                                                                                None
                                                                            </SelectItem>
                                                                            <SelectItem value="tent">
                                                                                🏕️
                                                                                Tent
                                                                                Stay
                                                                            </SelectItem>
                                                                            <SelectItem value="hotel">
                                                                                🏨
                                                                                Hotel
                                                                            </SelectItem>
                                                                            <SelectItem value="guesthouse">
                                                                                🏠
                                                                                Guesthouse
                                                                            </SelectItem>
                                                                            <SelectItem value="homestay">
                                                                                🏡
                                                                                Homestay
                                                                            </SelectItem>
                                                                            <SelectItem value="houseboat">
                                                                                🛥️
                                                                                Houseboat
                                                                            </SelectItem>
                                                                            <SelectItem value="resort">
                                                                                🏖️
                                                                                Resort
                                                                            </SelectItem>
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                )
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-gray-500">
                                            <Bed className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-lg font-medium">
                                                No Accommodations Found
                                            </p>
                                            <p className="text-sm">
                                                This trek doesn't have any
                                                accommodation details configured
                                                yet.
                                            </p>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading}>
                                {loading ? "Saving..." : "Save Changes"}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default LimitedTrekEdit;
