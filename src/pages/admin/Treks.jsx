import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminTreks = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Treks</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Trek Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Trek management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminTreks;
