import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const StatCard = ({
    title,
    value,
    description,
    icon: Icon,
    trend,
    className,
    gradient = "none",
}) => {
    return (
        <Card
            className={cn(
                "overflow-hidden transition-all duration-200 hover:shadow-lg",
                gradient !== "none" && `text-white`,
                gradient === "blue" &&
                    "bg-gradient-to-br from-blue-500 to-blue-600",
                gradient === "green" &&
                    "bg-gradient-to-br from-green-500 to-green-600",
                gradient === "purple" &&
                    "bg-gradient-to-br from-purple-500 to-purple-600",
                gradient === "orange" &&
                    "bg-gradient-to-br from-orange-500 to-orange-600",
                className
            )}
        >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {Icon && (
                    <Icon
                        className={cn(
                            "h-4 w-4",
                            gradient !== "none"
                                ? "text-white/80"
                                : "text-muted-foreground"
                        )}
                    />
                )}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {description && (
                    <p
                        className={cn(
                            "text-xs",
                            gradient !== "none"
                                ? "text-white/80"
                                : "text-muted-foreground"
                        )}
                    >
                        {description}
                    </p>
                )}
                {trend && (
                    <div
                        className={cn(
                            "mt-2 flex items-center text-xs font-medium",
                            trend.isPositive
                                ? gradient !== "none"
                                    ? "text-white"
                                    : "text-green-600"
                                : gradient !== "none"
                                ? "text-white/90"
                                : "text-red-600"
                        )}
                    >
                        {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}%
                        <span
                            className={cn(
                                "ml-1",
                                gradient !== "none"
                                    ? "text-white/70"
                                    : "text-muted-foreground"
                            )}
                        >
                            vs last period
                        </span>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export { StatCard };
