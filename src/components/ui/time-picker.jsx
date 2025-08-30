import * as React from "react";
import { Clock, X, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

export function TimePickerComponent({
    value,
    onChange,
    className,
    placeholder = "Select time",
    showClear = true,
    onClear,
}) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [hourValue, setHourValue] = React.useState("");
    const [minuteValue, setMinuteValue] = React.useState("");
    const [ampmValue, setAmpmValue] = React.useState("AM");
    const [isUserInteracting, setIsUserInteracting] = React.useState(false);

    // Generate hours (00-12 for 12-hour format)
    const hours = Array.from({ length: 13 }, (_, i) =>
        i.toString().padStart(2, "0")
    );

    // Generate minutes (00-59)
    const minutes = Array.from({ length: 60 }, (_, i) =>
        i.toString().padStart(2, "0")
    );

    React.useEffect(() => {
        // Only sync with parent value if user is not currently interacting
        if (!isUserInteracting && value) {
            if (value.time) {
                const [hours, minutes] = value.time.split(":");
                setHourValue(hours || "");
                setMinuteValue(minutes || "");
            } else {
                setHourValue("");
                setMinuteValue("");
            }
            setAmpmValue(value.ampm || "AM");
        }
    }, [value, isUserInteracting]);

    const handleHourChange = (hour) => {
        setIsUserInteracting(true);
        setHourValue(hour);
        // Use the new hour with current minute and ampm
        updateTime(hour, minuteValue, ampmValue);
        // Reset interaction flag after a short delay
        setTimeout(() => setIsUserInteracting(false), 100);
    };

    const handleMinuteChange = (minute) => {
        setIsUserInteracting(true);
        setMinuteValue(minute);
        // Use current hour with new minute and ampm
        updateTime(hourValue, minute, ampmValue);
        // Reset interaction flag after a short delay
        setTimeout(() => setIsUserInteracting(false), 100);
    };

    const handleAmpmChange = (ampm) => {
        setIsUserInteracting(true);
        setAmpmValue(ampm);
        // Use current hour and minute with new ampm
        updateTime(hourValue, minuteValue, ampm);
        // Reset interaction flag after a short delay
        setTimeout(() => setIsUserInteracting(false), 100);
    };

    const updateTime = (hour, minute, ampm) => {
        if (hour && minute) {
            const timeString = `${hour}:${minute}`;
            if (onChange) {
                onChange({ time: timeString, ampm });
            }
        }
    };

    const handleClear = () => {
        setHourValue("");
        setMinuteValue("");
        setAmpmValue("AM");
        if (onClear) {
            onClear();
        }
        if (onChange) {
            onChange({ time: "", ampm: "AM" });
        }
    };

    const formatDisplayValue = () => {
        if (hourValue && minuteValue) {
            return `${hourValue}:${minuteValue} ${ampmValue}`;
        }
        return placeholder;
    };

    return (
        <div className={cn("relative", className)}>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={cn(
                            "w-full justify-start text-left font-normal h-10",
                            !hourValue &&
                                !minuteValue &&
                                "text-muted-foreground"
                        )}
                    >
                        <Clock className="mr-2 h-4 w-4" />
                        {formatDisplayValue()}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-4" align="start">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-sm font-medium">
                                Select Time
                            </Label>
                            <div className="flex items-center gap-2">
                                {/* Hours Dropdown */}
                                <div className="relative">
                                    <Select
                                        value={hourValue}
                                        onValueChange={handleHourChange}
                                    >
                                        <SelectTrigger className="w-20 h-10">
                                            <SelectValue placeholder="Hr" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-48">
                                            {hours.map((hour) => (
                                                <SelectItem
                                                    key={hour}
                                                    value={hour}
                                                >
                                                    {hour}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Minutes Dropdown */}
                                <div className="relative">
                                    <Select
                                        value={minuteValue}
                                        onValueChange={handleMinuteChange}
                                    >
                                        <SelectTrigger className="w-20 h-10">
                                            <SelectValue placeholder="Min" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-48">
                                            {minutes.map((minute) => (
                                                <SelectItem
                                                    key={minute}
                                                    value={minute}
                                                >
                                                    {minute}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* AM/PM Selection */}
                                <div className="flex gap-1">
                                    <Button
                                        variant={
                                            ampmValue === "AM"
                                                ? "default"
                                                : "outline"
                                        }
                                        size="sm"
                                        onClick={() => handleAmpmChange("AM")}
                                        className="w-12 h-10 text-xs"
                                    >
                                        AM
                                    </Button>
                                    <Button
                                        variant={
                                            ampmValue === "PM"
                                                ? "default"
                                                : "outline"
                                        }
                                        size="sm"
                                        onClick={() => handleAmpmChange("PM")}
                                        className="w-12 h-10 text-xs"
                                    >
                                        PM
                                    </Button>
                                </div>
                            </div>
                        </div>

                        {showClear && (hourValue || minuteValue) && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleClear}
                                className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                                <X className="mr-2 h-4 w-4" />
                                Clear Time
                            </Button>
                        )}
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}
