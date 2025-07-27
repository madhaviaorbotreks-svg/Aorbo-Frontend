import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminTrekCategories = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Trek Categories</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Category Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Trek category management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminTrekCategories;
