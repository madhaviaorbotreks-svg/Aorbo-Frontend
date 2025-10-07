import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Overview from "./Overview";
import Bookings from "./Bookings";
import Customers from "./Customers";
import Disputes from "./Disputes";

const BookingsCustomers = () => {
    const STORAGE_KEY = "vendor_bookings_customers_active_tab";

    // Initialize from storage to persist across refreshes
    const [activeTab, setActiveTab] = useState(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            return saved || "overview";
        } catch (e) {
            return "overview";
        }
    });

    // Persist changes to storage
    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, activeTab);
        } catch (e) {}
    }, [activeTab]);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        Bookings & Customers
                    </h1>
                    <p className="text-muted-foreground">
                        Manage your trek bookings, customer relationships, and
                        disputes
                    </p>
                </div>
                    </div>

            <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="space-y-6"
            >
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="bookings">Trek Bookings</TabsTrigger>
                    <TabsTrigger value="customers">
                        Customer Management
                    </TabsTrigger>
                    <TabsTrigger value="disputes">Disputes</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    <Overview />
                </TabsContent>

                <TabsContent value="bookings" className="space-y-6">
                    <Bookings />
                </TabsContent>

                <TabsContent value="customers" className="space-y-6">
                    <Customers />
                </TabsContent>

                <TabsContent value="disputes" className="space-y-6">
                    <Disputes />
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default BookingsCustomers;
