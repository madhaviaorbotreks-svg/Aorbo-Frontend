import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2 } from "lucide-react";
import { apiVendor } from "@/lib/api";

export function EditCouponModal({ open, onOpenChange, coupon, onSuccess }) {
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
    terms_and_conditions: [""],
    assigned_trek_id: "",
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
      const treksData = data.data || data || [];
      setTreks(treksData);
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

  useEffect(() => {
    if (coupon && open) {
      // Fetch treks when modal opens
      fetchTreks();
      
      // Parse terms and conditions
      let terms = [""];
      if (coupon.terms_and_conditions) {
        if (typeof coupon.terms_and_conditions === 'string') {
          try {
            terms = JSON.parse(coupon.terms_and_conditions);
          } catch (e) {
            terms = [coupon.terms_and_conditions];
          }
        } else if (Array.isArray(coupon.terms_and_conditions)) {
          terms = coupon.terms_and_conditions;
        }
      }

      setFormData({
        title: coupon.title || "",
        coupon_code: coupon.code || "",
        discount_type: coupon.discount_type || "",
        discount_value: coupon.discount_value || "",
        valid_from: coupon.valid_from ? new Date(coupon.valid_from).toISOString().split('T')[0] : "",
        valid_until: coupon.valid_until ? new Date(coupon.valid_until).toISOString().split('T')[0] : "",
        reason: coupon.description || "",
        terms_and_conditions: terms.length > 0 ? terms : [""],
        assigned_trek_id: coupon.assigned_trek_id?.toString() || "none",
      });
      setErrors({});
    }
  }, [coupon, open]);

  // Update form data when treks are loaded and we have a coupon with assigned_trek_id
  useEffect(() => {
    if (treks.length > 0 && coupon && coupon.assigned_trek_id) {
      const assignedTrek = treks.find(trek => trek.id.toString() === coupon.assigned_trek_id.toString());
      
      if (assignedTrek) {
        setFormData(prev => ({
          ...prev,
          assigned_trek_id: assignedTrek.id.toString()
        }));
      }
    }
  }, [treks, coupon]);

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
    } else {
      const validFromDate = new Date(formData.valid_from);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // Check if it's today or a future date
      if (validFromDate < today) {
        newErrors.valid_from = "Valid from date must be today or a future date";
      }
      
      // Check year range
      const currentYear = new Date().getFullYear();
      if (validFromDate.getFullYear() < currentYear || validFromDate.getFullYear() > 2030) {
        newErrors.valid_from = "Year must be between current year and 2030";
      }
    }
    
    if (!formData.valid_until) {
      newErrors.valid_until = "Valid until date is required";
    } else if (formData.valid_from && formData.valid_until) {
      const validFromDate = new Date(formData.valid_from);
      const validUntilDate = new Date(formData.valid_until);
      
      if (validUntilDate <= validFromDate) {
        newErrors.valid_until = "Valid until date must be after valid from date";
      }
      
      // Check year range
      if (validUntilDate.getFullYear() > 2030) {
        newErrors.valid_until = "Year must not exceed 2030";
      }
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
      const data = await apiVendor.put(`/api/vendor/coupons/${coupon.id}`, couponData);

      toast({
        title: "Coupon Updated Successfully",
        description: `Your coupon "${formData.coupon_code}" has been updated.`,
      });
      
      onOpenChange(false);
      setErrors({});
      onSuccess?.();
    } catch (error) {
      console.error("Error updating coupon:", error);
      
      // Handle different types of errors
      let errorMessage = "Failed to update coupon";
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
              fieldErrors[frontendField] = detail.message || detail.msg || "Invalid value";
            }
          });
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        }
      }
      
      setErrors(fieldErrors);
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: undefined
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Coupon</DialogTitle>
          <DialogDescription>
            Update your coupon details. Changes will be reviewed by admin.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Coupon Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                placeholder="Enter coupon title"
                className={errors.title ? "border-red-500" : ""}
              />
              {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="coupon_code">Coupon Code *</Label>
              <Input
                id="coupon_code"
                value={formData.coupon_code}
                onChange={(e) => handleInputChange("coupon_code", e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className={errors.coupon_code ? "border-red-500" : ""}
              />
              {errors.coupon_code && <p className="text-sm text-red-500">{errors.coupon_code}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discount_type">Discount Type *</Label>
              <Select
                value={formData.discount_type}
                onValueChange={(value) => handleInputChange("discount_type", value)}
              >
                <SelectTrigger className={errors.discount_type ? "border-red-500" : ""}>
                  <SelectValue placeholder="Select discount type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">Fixed Amount</SelectItem>
                  <SelectItem value="percentage">Percentage</SelectItem>
                </SelectContent>
              </Select>
              {errors.discount_type && <p className="text-sm text-red-500">{errors.discount_type}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="discount_value">Discount Value *</Label>
              <Input
                id="discount_value"
                type="number"
                min="0"
                max={formData.discount_type === "percentage" ? "100" : undefined}
                step={formData.discount_type === "percentage" ? "0.01" : "0.01"}
                value={formData.discount_value}
                onChange={(e) => handleInputChange("discount_value", parseFloat(e.target.value) || "")}
                placeholder={formData.discount_type === "percentage" ? "Enter percentage" : "Enter amount"}
                className={errors.discount_value ? "border-red-500" : ""}
              />
              {errors.discount_value && <p className="text-sm text-red-500">{errors.discount_value}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="valid_from">Valid From *</Label>
              <Input
                id="valid_from"
                type="date"
                min={new Date().toISOString().split('T')[0]}
                max="2030-12-31"
                value={formData.valid_from}
                onChange={(e) => {
                  const selectedDate = new Date(e.target.value);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  
                  // Validate future date
                  if (selectedDate < today) {
                    setErrors(prev => ({...prev, valid_from: "Valid from date must be today or a future date"}));
                    return;
                  }
                  
                  // Validate year range
                  const selectedYear = selectedDate.getFullYear();
                  const currentYear = new Date().getFullYear();
                  if (selectedYear < currentYear || selectedYear > 2030) {
                    setErrors(prev => ({...prev, valid_from: "Year must be between current year and 2030"}));
                    return;
                  }
                  
                  handleInputChange("valid_from", e.target.value);
                }}
                onBlur={(e) => {
                  // Additional validation on blur for manual input
                  const value = e.target.value;
                  if (value) {
                    const selectedDate = new Date(value);
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    
                    if (selectedDate < today || selectedDate.getFullYear() > 2030) {
                      setErrors(prev => ({...prev, valid_from: "Invalid date: must be today or future date (current year to 2030)"}));
                      e.target.focus();
                    }
                  }
                }}
                className={errors.valid_from ? "border-red-500" : ""}
              />
              {errors.valid_from && <p className="text-sm text-red-500">{errors.valid_from}</p>}
              <p className="text-xs text-gray-400">Must be today or a future date (current year to 2030)</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="valid_until">Valid Until *</Label>
              <Input
                id="valid_until"
                type="date"
                min={formData.valid_from || new Date().toISOString().split('T')[0]}
                max="2030-12-31"
                value={formData.valid_until}
                onChange={(e) => {
                  const selectedDate = new Date(e.target.value);
                  const startDate = formData.valid_from ? new Date(formData.valid_from) : new Date();
                  
                  // Validate that end date is after start date
                  if (selectedDate <= startDate) {
                    setErrors(prev => ({...prev, valid_until: "Valid until date must be after valid from date"}));
                    return;
                  }
                  
                  // Validate year range
                  const selectedYear = selectedDate.getFullYear();
                  if (selectedYear > 2030) {
                    setErrors(prev => ({...prev, valid_until: "Year must not exceed 2030"}));
                    return;
                  }
                  
                  handleInputChange("valid_until", e.target.value);
                }}
                onBlur={(e) => {
                  // Additional validation on blur for manual input
                  const value = e.target.value;
                  if (value) {
                    const selectedDate = new Date(value);
                    const startDate = formData.valid_from ? new Date(formData.valid_from) : new Date();
                    
                    if (selectedDate <= startDate || selectedDate.getFullYear() > 2030) {
                      setErrors(prev => ({...prev, valid_until: "Invalid date: must be after start date and not exceed year 2030"}));
                      e.target.focus();
                    }
                  }
                }}
                className={errors.valid_until ? "border-red-500" : ""}
              />
              {errors.valid_until && <p className="text-sm text-red-500">{errors.valid_until}</p>}
              <p className="text-xs text-gray-400">Must be after start date (not exceeding year 2030)</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assigned_trek_id">Assign to Trek (Optional)</Label>
            <Select
              key={`trek-select-${formData.assigned_trek_id}-${treks.length}`}
              value={formData.assigned_trek_id}
              onValueChange={(value) => {
                handleInputChange("assigned_trek_id", value);
              }}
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
            <Label htmlFor="reason">Reason for Update *</Label>
            <Textarea
              id="reason"
              value={formData.reason}
              onChange={(e) => handleInputChange("reason", e.target.value)}
              placeholder="Explain why you want to update this coupon"
              className={errors.reason ? "border-red-500" : ""}
            />
            {errors.reason && <p className="text-sm text-red-500">{errors.reason}</p>}
          </div>

          <div className="space-y-2">
            <Label>Terms and Conditions *</Label>
            {formData.terms_and_conditions.map((term, index) => (
              <div key={index} className="flex gap-2">
                <Input
                  value={term}
                  onChange={(e) => updateTermAndCondition(index, e.target.value)}
                  placeholder={`Term ${index + 1}`}
                  className={errors.terms_and_conditions ? "border-red-500" : ""}
                />
                {formData.terms_and_conditions.length > 1 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => removeTermAndCondition(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addTermAndCondition}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Term and Condition
            </Button>
            {errors.terms_and_conditions && <p className="text-sm text-red-500">{errors.terms_and_conditions}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Updating..." : "Update Coupon"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
