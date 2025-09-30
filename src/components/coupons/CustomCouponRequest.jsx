import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";
import { apiVendor } from "@/lib/api";

export function CustomCouponRequest({ vendorId, onSuccess }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    title: "",
    coupon_code: "",
    discount_type: "",
    discount_value: "",
    valid_from: "",
    valid_until: "",
    reason: "",
    terms_and_conditions: [""], // Array of terms and conditions
    assigned_trek_id: "", // Trek assignment
  });
  const [treks, setTreks] = useState([]);
  const [loadingTreks, setLoadingTreks] = useState(false);
  const { toast } = useToast();

  // Fetch vendor's treks
  const fetchTreks = async () => {
    try {
      setLoadingTreks(true);
      const response = await apiVendor.get('/api/vendor/treks');
      const data = response.data || response;
      setTreks(data.data || data || []);
    } catch (error) {
      console.error('Error fetching treks:', error);
      toast({
        title: "Error",
        description: "Failed to fetch treks",
        variant: "destructive",
      });
    } finally {
      setLoadingTreks(false);
    }
  };

  // Fetch treks when modal opens
  React.useEffect(() => {
    if (open) {
      fetchTreks();
    }
  }, [open]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) {
      newErrors.title = "Coupon title is required";
    } else if (formData.title.length < 3 || formData.title.length > 100) {
      newErrors.title = "Coupon title must be between 3 and 100 characters";
    }
    
    if (!formData.coupon_code.trim()) {
      newErrors.coupon_code = "Coupon code is required";
    } else if (formData.coupon_code.length < 3 || formData.coupon_code.length > 20) {
      newErrors.coupon_code = "Coupon code must be between 3 and 20 characters";
    } else if (!/^[A-Z0-9]+$/.test(formData.coupon_code)) {
      newErrors.coupon_code = "Coupon code must contain only uppercase letters and numbers";
    }
    
    if (!formData.discount_type) {
      newErrors.discount_type = "Please select a discount type";
    }
    
    if (!formData.discount_value || formData.discount_value <= 0) {
      newErrors.discount_value = "Discount value must be greater than 0";
    } else if (formData.discount_type === "percentage" && formData.discount_value > 100) {
      newErrors.discount_value = "Percentage discount cannot exceed 100%";
    }
    
    if (!formData.valid_from) {
      newErrors.valid_from = "Valid from date is required";
    }
    
    if (!formData.valid_until) {
      newErrors.valid_until = "Valid until date is required";
    } else if (formData.valid_from && formData.valid_until && new Date(formData.valid_until) <= new Date(formData.valid_from)) {
      newErrors.valid_until = "Valid until date must be after valid from date";
    }
    
    if (!formData.reason.trim()) {
      newErrors.reason = "Reason for request is required";
    } else if (formData.reason.length < 5) {
      newErrors.reason = "Reason must be at least 5 characters long";
    }
    
    // Validate terms and conditions
    const validTerms = formData.terms_and_conditions.filter(term => term.trim() !== "");
    if (validTerms.length === 0) {
      newErrors.terms_and_conditions = "At least one term and condition is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Add new term and condition field
  const addTermAndCondition = () => {
    setFormData({
      ...formData,
      terms_and_conditions: [...formData.terms_and_conditions, ""]
    });
  };

  // Remove term and condition field
  const removeTermAndCondition = (index) => {
    if (formData.terms_and_conditions.length > 1) {
      const newTerms = formData.terms_and_conditions.filter((_, i) => i !== index);
      setFormData({
        ...formData,
        terms_and_conditions: newTerms
      });
    }
  };

  // Update specific term and condition
  const updateTermAndCondition = (index, value) => {
    const newTerms = [...formData.terms_and_conditions];
    newTerms[index] = value;
    setFormData({
      ...formData,
      terms_and_conditions: newTerms
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    // Don't clear errors here - let them persist until form is successfully submitted

    try {
      // Prepare the data for the API
      const validTerms = formData.terms_and_conditions.filter(term => term.trim() !== "");
      const couponData = {
        title: formData.title,
        code: formData.coupon_code,
        description: formData.reason || "Custom coupon request",
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount_value),
        valid_from: formData.valid_from,
        valid_until: formData.valid_until,
        terms_and_conditions: JSON.stringify(validTerms),
        assigned_trek_id: formData.assigned_trek_id === "none" ? null : formData.assigned_trek_id || null,
      };

      // Use centralized API configuration
      const data = await apiVendor.post("/api/vendor/coupons", couponData);

      toast({
        title: "Coupon Created Successfully",
        description: `Your coupon "${formData.coupon_code}" has been created and is now active.`,
      });
      
      setOpen(false);
      setErrors({});
      setFormData({
        title: "",
        coupon_code: "",
        discount_type: "",
        discount_value: "",
        valid_from: "",
        valid_until: "",
        reason: "",
        terms_and_conditions: [""],
        assigned_trek_id: "none",
      });
      onSuccess?.();
    } catch (error) {
      console.error("Error creating coupon:", error);
      
      // Handle different types of errors
      let errorMessage = "Failed to create coupon";
      let fieldErrors = {};
      
      if (error.response?.data) {
        const errorData = error.response.data;
        
        // Handle validation errors with field-specific messages
        if (errorData.details && Array.isArray(errorData.details)) {
          errorData.details.forEach(detail => {
            if (detail.path) {
              // Map backend field names to frontend field names
              const fieldMap = {
                'title': 'title',
                'code': 'coupon_code',
                'description': 'reason',
                'discount_type': 'discount_type',
                'discount_value': 'discount_value',
                'valid_from': 'valid_from',
                'valid_until': 'valid_until',
                'terms_and_conditions': 'terms_and_conditions'
              };
              
              const frontendField = fieldMap[detail.path] || detail.path;
              fieldErrors[frontendField] = detail.msg || detail.message;
            }
          });
          errorMessage = "Please fix the validation errors below";
        } else if (errorData.error) {
          // Handle business logic errors
          errorMessage = errorData.error;
          
          // Map specific error messages to form fields
          if (errorData.error.includes("Coupon code already exists")) {
            fieldErrors.coupon_code = "This coupon code is already in use";
          } else if (errorData.error.includes("Valid from date cannot be in the past")) {
            fieldErrors.valid_from = "Valid from date cannot be in the past";
          } else if (errorData.error.includes("Valid until date must be after valid from date")) {
            fieldErrors.valid_until = "Valid until date must be after valid from date";
          } else if (errorData.error.includes("Invalid discount type")) {
            fieldErrors.discount_type = "Please select a valid discount type";
          } else if (errorData.error.includes("Percentage discount must be between 0 and 100")) {
            fieldErrors.discount_value = "Percentage discount must be between 0 and 100";
          } else if (errorData.error.includes("Fixed discount must be greater than 0")) {
            fieldErrors.discount_value = "Fixed discount must be greater than 0";
          }
        }
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Set field-specific errors
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      setOpen(open);
      if (!open) {
        // Only clear errors when closing the dialog
        setErrors({});
      }
    }}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Request Custom Coupon
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>Request Custom Coupon</DialogTitle>
          <DialogDescription>
            Submit a request for a custom coupon. This will be reviewed by our team.
            {Object.keys(errors).length > 0 && (
              <span className="text-red-500 text-sm mt-1 block">
                Please fix {Object.keys(errors).length} error{Object.keys(errors).length > 1 ? 's' : ''} below.
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto pr-2">
          <form onSubmit={handleSubmit} className="space-y-4 pb-4">
          <div className="space-y-2">
            <Label htmlFor="title">Coupon Title</Label>
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter a descriptive title for your coupon"
              className={errors.title ? "border-red-500" : ""}
              required
            />
            {errors.title && (
              <p className="text-sm text-red-500">{errors.title}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="coupon_code">Enter coupon code</Label>
            <Input
              id="coupon_code"
              type="text"
              value={formData.coupon_code}
              onChange={(e) => setFormData({ ...formData, coupon_code: e.target.value.toUpperCase() })}
              placeholder="Enter your desired coupon code"
              className={errors.coupon_code ? "border-red-500" : ""}
              required
            />
            {errors.coupon_code && (
              <p className="text-sm text-red-500">{errors.coupon_code}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discount_type">Discount Type</Label>
              <Select
                value={formData.discount_type}
                onValueChange={(value) => setFormData({ ...formData, discount_type: value })}
                required
              >
                <SelectTrigger className={errors.discount_type ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                </SelectContent>
              </Select>
              {errors.discount_type && (
                <p className="text-sm text-red-500">{errors.discount_type}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="discount_value">
                Discount Value {formData.discount_type === "percentage" ? "(%)" : "(₹)"}
              </Label>
              <div className="relative">
                <Input
                  id="discount_value"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.discount_value}
                  onChange={(e) => setFormData({ ...formData, discount_value: e.target.value })}
                  placeholder={formData.discount_type === "percentage" ? "25.00" : "50.00"}
                  className={errors.discount_value ? "border-red-500" : ""}
                  required
                />
                {formData.discount_type && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-gray-500">
                    {formData.discount_type === "percentage" ? "%" : "₹"}
                  </div>
                )}
              </div>
              {errors.discount_value && (
                <p className="text-sm text-red-500">{errors.discount_value}</p>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="valid_from">Valid From</Label>
              <Input
                id="valid_from"
                type="date"
                value={formData.valid_from}
                onChange={(e) => setFormData({ ...formData, valid_from: e.target.value })}
                className={errors.valid_from ? "border-red-500" : ""}
                required
              />
              {errors.valid_from && (
                <p className="text-sm text-red-500">{errors.valid_from}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="valid_until">Valid Until</Label>
              <Input
                id="valid_until"
                type="date"
                value={formData.valid_until}
                onChange={(e) => setFormData({ ...formData, valid_until: e.target.value })}
                className={errors.valid_until ? "border-red-500" : ""}
                required
              />
              {errors.valid_until && (
                <p className="text-sm text-red-500">{errors.valid_until}</p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="assigned_trek_id">Assign to Trek (Optional)</Label>
            <Select
              value={formData.assigned_trek_id}
              onValueChange={(value) => setFormData({ ...formData, assigned_trek_id: value })}
            >
              <SelectTrigger className={errors.assigned_trek_id ? "border-red-500" : ""}>
                <SelectValue placeholder={loadingTreks ? "Loading treks..." : "Select a trek (optional)"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No specific trek (General coupon)</SelectItem>
                {treks.map((trek) => (
                  <SelectItem key={trek.id} value={trek.id.toString()}>
                    {trek.title} - {trek.destinationData?.name || 'Unknown Destination'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.assigned_trek_id && (
              <p className="text-sm text-red-500">{errors.assigned_trek_id}</p>
            )}
            <p className="text-xs text-gray-500">
              Leave empty to create a general coupon that can be used on any trek
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reason">Reason for Request</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              placeholder="Explain why you need this custom coupon..."
              className={`min-h-[80px] ${errors.reason ? "border-red-500" : ""}`}
              required
            />
            {errors.reason && (
              <p className="text-sm text-red-500">{errors.reason}</p>
            )}
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Terms and Conditions</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addTermAndCondition}
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Point
              </Button>
            </div>
            
            <div className="space-y-2">
              {formData.terms_and_conditions.map((term, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="flex-1">
                    <Input
                      value={term}
                      onChange={(e) => updateTermAndCondition(index, e.target.value)}
                      placeholder={`Enter term and condition ${index + 1}...`}
                      className={errors.terms_and_conditions ? "border-red-500" : ""}
                    />
                  </div>
                  {formData.terms_and_conditions.length > 1 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeTermAndCondition(index)}
                      className="text-red-500 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
            
            <p className="text-sm text-gray-500">
              Add specific restrictions, limitations, or special conditions that apply to this coupon. Each point will be displayed as a bullet point.
            </p>
            {errors.terms_and_conditions && (
              <p className="text-sm text-red-500">{errors.terms_and_conditions}</p>
            )}
          </div>
          </form>
        </div>
        <DialogFooter className="flex-shrink-0 border-t pt-4 mt-4">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading} onClick={handleSubmit}>
            {loading ? "Submitting..." : "Submit Request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
