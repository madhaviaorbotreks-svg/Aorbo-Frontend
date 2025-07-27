import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminBookingCancellations = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Booking Cancellations</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Cancellation Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Booking cancellation management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminBookingCancellations;
