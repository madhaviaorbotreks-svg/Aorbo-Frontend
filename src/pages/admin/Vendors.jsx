import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminVendors = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Vendors</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Vendor Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Vendor management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminVendors;
