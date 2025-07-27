import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSupport = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Support & Tickets</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Support Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Support management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSupport;
