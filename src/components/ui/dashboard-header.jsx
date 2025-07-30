import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown, Filter } from "lucide-react";

const DashboardHeader = ({ title, description, tabs, defaultTab, actions }) => {
    return (
        <div className="flex flex-col space-y-4">
            <div className="flex flex-col space-y-2 md:flex-row md:items-center md:justify-between md:space-y-0">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-muted-foreground">{description}</p>
                    )}
                </div>
                {actions && (
                    <div className="flex items-center gap-2">{actions}</div>
                )}
            </div>
            {tabs && (
                <Tabs
                    defaultValue={defaultTab || tabs[0].value}
                    className="w-full"
                >
                    <div className="flex items-center justify-between">
                        <TabsList className="grid w-full max-w-md grid-cols-3">
                            {tabs.map((tab) => (
                                <TabsTrigger key={tab.value} value={tab.value}>
                                    {tab.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                        <div className="hidden md:flex md:items-center md:gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 gap-1 bg-transparent"
                            >
                                <Filter className="h-3.5 w-3.5" />
                                <span>Filter</span>
                                <ChevronDown className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    </div>
                </Tabs>
            )}
        </div>
    );
};

export { DashboardHeader };
