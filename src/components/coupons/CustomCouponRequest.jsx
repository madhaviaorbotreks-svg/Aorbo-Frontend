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
import { Plus } from "lucide-react";

export function CustomCouponRequest({ vendorId, onSuccess }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    coupon_code: "",
    discount_type: "",
    discount_value: "",
    valid_from: "",
    valid_to: "",
    reason: "",
    terms_and_conditions: "",
  });
  const { toast } = useToast();

  const validateForm = () => {
    const newErrors = {};
    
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
    
    if (!formData.valid_to) {
      newErrors.valid_to = "Valid to date is required";
    } else if (formData.valid_from && formData.valid_to && new Date(formData.valid_to) <= new Date(formData.valid_from)) {
      newErrors.valid_to = "Valid to date must be after valid from date";
    }
    
    if (!formData.reason.trim()) {
      newErrors.reason = "Reason for request is required";
    } else if (formData.reason.length < 5) {
      newErrors.reason = "Reason must be at least 5 characters long";
    }
    
    if (!formData.terms_and_conditions.trim()) {
      newErrors.terms_and_conditions = "Terms and conditions are required";
    } else if (formData.terms_and_conditions.length < 10) {
      newErrors.terms_and_conditions = "Terms and conditions must be at least 10 characters long";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setErrors({});

    try {
      // Prepare the data for the API
      const couponData = {
        code: formData.coupon_code,
        description: formData.reason || "Custom coupon request",
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount_value),
        valid_from: formData.valid_from,
        valid_until: formData.valid_to,
        terms_and_conditions: formData.terms_and_conditions,
      };

      // Make API call to create coupon
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:3001"}/api/vendor/coupons`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("aorboToken") || localStorage.getItem("tempToken")}`,
        },
        body: JSON.stringify(couponData),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle validation errors
        if (data.details && Array.isArray(data.details)) {
          const errorMessages = data.details.map(detail => detail.msg).join(', ');
          throw new Error(errorMessages);
        }
        throw new Error(data.error || data.message || "Failed to create coupon");
      }

      toast({
        title: "Coupon Created Successfully",
        description: `Your coupon "${formData.coupon_code}" has been created and is now active.`,
      });
      
      setOpen(false);
      setErrors({});
      setFormData({
        coupon_code: "",
        discount_type: "",
        discount_value: "",
        valid_from: "",
        valid_to: "",
        reason: "",
        terms_and_conditions: "",
      });
      onSuccess?.();
    } catch (error) {
      console.error("Error creating coupon:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create coupon",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => {
      setOpen(open);
      if (open) {
        setErrors({});
      }
    }}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          Request Custom Coupon
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Request Custom Coupon</DialogTitle>
          <DialogDescription>
            Submit a request for a custom coupon. This will be reviewed by our team.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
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
              <Label htmlFor="valid_to">Valid To</Label>
              <Input
                id="valid_to"
                type="date"
                value={formData.valid_to}
                onChange={(e) => setFormData({ ...formData, valid_to: e.target.value })}
                className={errors.valid_to ? "border-red-500" : ""}
                required
              />
              {errors.valid_to && (
                <p className="text-sm text-red-500">{errors.valid_to}</p>
              )}
            </div>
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
          <div className="space-y-2">
            <Label htmlFor="terms_and_conditions">Terms and Conditions</Label>
            <Textarea
              id="terms_and_conditions"
              value={formData.terms_and_conditions}
              onChange={(e) => setFormData({ ...formData, terms_and_conditions: e.target.value })}
              placeholder="Enter terms and conditions for this coupon (e.g., minimum purchase amount, exclusions, validity period, etc.)"
              className={`min-h-[100px] ${errors.terms_and_conditions ? "border-red-500" : ""}`}
              required
            />
            <p className="text-sm text-gray-500">
              Specify any restrictions, limitations, or special conditions that apply to this coupon.
            </p>
            {errors.terms_and_conditions && (
              <p className="text-sm text-red-500">{errors.terms_and_conditions}</p>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Request"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
