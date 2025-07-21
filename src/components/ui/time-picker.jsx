import * as React from "react";
import { Clock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

export function TimePickerComponent({
    value,
    onChange,
    className,
    placeholder = "Select time",
    showClear = true,
    onClear,
}) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [timeValue, setTimeValue] = React.useState(value?.time || "");
    const [ampmValue, setAmpmValue] = React.useState(value?.ampm || "AM");

    React.useEffect(() => {
        if (value) {
            setTimeValue(value.time || "");
            setAmpmValue(value.ampm || "AM");
        }
    }, [value]);

    const handleTimeChange = (e) => {
        const newTime = e.target.value;

        // Only allow valid time format (HH:MM)
        const timeRegex = /^([0-9]|0[0-9]|1[0-9]|2[0-3]):?([0-5][0-9])?$/;

        if (newTime === "" || timeRegex.test(newTime)) {
            // Format the time properly
            let formattedTime = newTime;
            if (newTime.length === 4 && !newTime.includes(":")) {
                // If user types 4 digits without colon, add it
                formattedTime = newTime.slice(0, 2) + ":" + newTime.slice(2);
            }

            setTimeValue(formattedTime);
            if (onChange && formattedTime) {
                onChange({ time: formattedTime, ampm: ampmValue });
            }
        }
    };

    const handleAmpmChange = (newAmpm) => {
        setAmpmValue(newAmpm);
        if (onChange && timeValue) {
            onChange({ time: timeValue, ampm: newAmpm });
        }
    };

    const handleClear = () => {
        setTimeValue("");
        setAmpmValue("AM");
        if (onClear) {
            onClear();
        }
        if (onChange) {
            onChange({ time: "", ampm: "AM" });
        }
    };

    const formatDisplayValue = () => {
        if (timeValue) {
            return `${timeValue} ${ampmValue}`;
        }
        return placeholder;
    };

    // Quick time presets
    const quickTimes = [
        "06:00",
        "07:00",
        "08:00",
        "09:00",
        "10:00",
        "11:00",
        "12:00",
        "01:00",
        "02:00",
        "03:00",
        "04:00",
        "05:00",
        "06:00 PM",
        "07:00 PM",
        "08:00 PM",
        "09:00 PM",
        "10:00 PM",
        "11:00 PM",
    ];

    const handleQuickTimeSelect = (quickTime) => {
        const [time, ampm] = quickTime.split(" ");
        const finalAmpm =
            ampm || (parseInt(time.split(":")[0]) >= 12 ? "PM" : "AM");

        setTimeValue(time);
        setAmpmValue(finalAmpm);

        if (onChange) {
            onChange({ time, ampm: finalAmpm });
        }

        setIsOpen(false);
    };

    return (
        <div className={cn("relative", className)}>
            <Popover open={isOpen} onOpenChange={setIsOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        className={cn(
                            "w-full justify-start text-left font-normal h-10",
                            !timeValue && "text-muted-foreground"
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
                                <Input
                                    type="text"
                                    value={timeValue}
                                    onChange={handleTimeChange}
                                    className="flex-1"
                                    placeholder="HH:MM"
                                    pattern="[0-9]{1,2}:[0-9]{2}"
                                    maxLength="5"
                                />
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

                        {/* Quick time presets */}
                        <div className="space-y-2">
                            <Label className="text-sm font-medium text-muted-foreground">
                                Quick Select
                            </Label>
                            <div className="grid grid-cols-3 gap-2">
                                {quickTimes.map((time) => (
                                    <Button
                                        key={time}
                                        variant="outline"
                                        size="sm"
                                        className="text-xs h-8"
                                        onClick={() =>
                                            handleQuickTimeSelect(time)
                                        }
                                    >
                                        {time}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {showClear && timeValue && (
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
