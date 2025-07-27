import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminUserTickets = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">User Tickets</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Ticket Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        User ticket management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminUserTickets;
