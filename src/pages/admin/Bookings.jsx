import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminBookings = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Bookings</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Booking Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Booking management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminBookings;
