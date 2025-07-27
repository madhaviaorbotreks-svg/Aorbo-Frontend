import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSystemPolicies = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">System Policies</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Policy Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        System policy management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSystemPolicies;
