import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CreditCard, Check } from "lucide-react";
import { toast } from "sonner";
import { apiVendor } from "@/lib/api";

const BankDetailsStep = ({ data, updateData, onNext, onPrev }) => {
    const [bankData, setBankData] = useState({
        accountHolderName: data.bank?.accountHolderName || "",
        bankName: data.bank?.bankName || "",
        ifscCode: data.bank?.ifscCode || "",
        accountNumber: data.bank?.accountNumber || "",
        confirmAccountNumber: data.bank?.confirmAccountNumber || "",
    });



    const handleBankChange = (field, value) => {
        const updated = { ...bankData, [field]: value };
        setBankData(updated);
        updateData("bank", updated);
    };


    const [isSaving, setIsSaving] = useState(false);

    const handleSaveAndContinue = async () => {
        if (!isFormValid) return;

        setIsSaving(true);
        try {
            const response = await apiVendor.saveBankDetailsStep({ bankData });

            if (response.success) {
                toast.success("Bank details saved successfully!");
                onNext();
            } else {
                toast.error(response.message || "Failed to save bank details");
            }
        } catch (error) {
            console.error('Error saving bank details:', error);
            toast.error("Failed to save bank details. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    // IFSC Code validation (basic pattern)
    const ifscValid = bankData.ifscCode.length === 11 && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankData.ifscCode);

    const isFormValid =
        bankData.accountHolderName &&
        bankData.bankName &&
        bankData.ifscCode &&
        bankData.accountNumber &&
        bankData.confirmAccountNumber &&
        bankData.accountNumber === bankData.confirmAccountNumber;

    return (
        <div className="space-y-6 sm:space-y-8 md:space-y-10">
            <Card className="p-4 sm:p-6 md:p-8 lg:p-12 bg-gradient-to-br from-green-800/95 to-emerald-700/95 backdrop-blur-sm border border-green-600/30 shadow-2xl shadow-green-900/50">
                <div className="flex items-center gap-3 sm:gap-4 mb-6 sm:mb-8 md:mb-10">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                        <CreditCard className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-white" />
                    </div>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-white">Bank Account Details</h3>
                </div>

                <div className="space-y-8">
                    <div>
                        <Label htmlFor="accountHolderName" className="text-lg font-bold text-green-100 mb-3 block">
                            Account Holder Name *
                        </Label>
                        <Input
                            id="accountHolderName"
                            value={bankData.accountHolderName}
                            onChange={(e) => handleBankChange("accountHolderName", e.target.value)}
                            placeholder="Enter account holder name"
                            className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                        />
                    </div>

                    <div>
                        <Label htmlFor="bankName" className="text-lg font-bold text-green-100 mb-3 block">
                            Bank Name *
                        </Label>
                        <Input
                            id="bankName"
                            value={bankData.bankName}
                            onChange={(e) => handleBankChange("bankName", e.target.value)}
                            placeholder="Enter bank name"
                            className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                        />
                    </div>

                    <div>
                        <Label htmlFor="ifscCode" className="text-lg font-bold text-green-100 mb-3 block">
                            IFSC Code *
                        </Label>
                        <div className="relative">
                            <Input
                                id="ifscCode"
                                value={bankData.ifscCode}
                                onChange={(e) => handleBankChange("ifscCode", e.target.value.toUpperCase())}
                                placeholder="ABCD0123456"
                                className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 pr-12 text-lg"
                                maxLength={11}
                            />
                            {ifscValid && (
                                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                    <Check className="w-6 h-6 text-emerald-400" />
                                </div>
                            )}
                        </div>
                        {ifscValid && (
                            <p className="text-sm text-emerald-300 mt-2">Ensure IFSC is correct!</p>
                        )}
                    </div>

                    <div>
                        <Label htmlFor="accountNumber" className="text-lg font-bold text-green-100 mb-3 block">
                            Account Number *
                        </Label>
                        <Input
                            id="accountNumber"
                            value={bankData.accountNumber}
                            onChange={(e) => handleBankChange("accountNumber", e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter account number"
                            className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                        />
                    </div>

                    <div>
                        <Label htmlFor="confirmAccountNumber" className="text-lg font-bold text-green-100 mb-3 block">
                            Confirm Account Number *
                        </Label>
                        <Input
                            id="confirmAccountNumber"
                            value={bankData.confirmAccountNumber}
                            onChange={(e) => handleBankChange("confirmAccountNumber", e.target.value.replace(/\D/g, ''))}
                            placeholder="Re-enter account number"
                            className="h-16 rounded-2xl border-2 border-green-600/50 focus:border-emerald-400 bg-green-900/50 text-white placeholder-green-300 text-lg"
                        />
                        {bankData.confirmAccountNumber && bankData.accountNumber !== bankData.confirmAccountNumber && (
                            <p className="text-sm text-red-300 mt-2">Account numbers do not match!</p>
                        )}
                        {bankData.confirmAccountNumber && bankData.accountNumber === bankData.confirmAccountNumber && (
                            <p className="text-sm text-emerald-300 mt-2">Account numbers match!</p>
                        )}
                    </div>
                </div>

                {/* Navigation Buttons */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 sm:gap-0 mt-8 sm:mt-12 md:mt-16 pt-6 sm:pt-8 md:pt-10 border-t border-green-600/30">
                    <Button
                        onClick={onPrev}
                        variant="outline"
                        className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-transparent border-2 border-green-400 text-green-100 hover:bg-green-700 text-sm sm:text-base md:text-lg font-semibold"
                    >
                        Previous
                    </Button>
                    <div className="w-full sm:w-auto flex justify-end">
                        <Button
                            onClick={handleSaveAndContinue}
                            disabled={!isFormValid || isSaving}
                            className="w-full sm:w-auto px-8 sm:px-12 py-3 sm:py-4 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white rounded-xl sm:rounded-2xl shadow-xl shadow-emerald-500/25 text-sm sm:text-base md:text-lg font-bold disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : "Save & Continue"}
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default BankDetailsStep;
