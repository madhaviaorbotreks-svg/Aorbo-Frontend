import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminCommunications = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Communications</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Communication Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Communication management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminCommunications;
