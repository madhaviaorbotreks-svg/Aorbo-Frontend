import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DynamicAccommodation = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Dynamic Accommodation</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Accommodation Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Dynamic accommodation management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default DynamicAccommodation;
