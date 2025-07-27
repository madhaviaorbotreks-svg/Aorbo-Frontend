import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminSystemVersion = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">System Version</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Version Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        System version management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminSystemVersion;
