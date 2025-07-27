import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const AdminLocationWeather = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Weather Management</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Weather Data</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Weather management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default AdminLocationWeather;
