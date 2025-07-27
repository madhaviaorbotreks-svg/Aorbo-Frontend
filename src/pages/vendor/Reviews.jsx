import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const Reviews = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6">Reviews</h1>
            <Card>
                <CardHeader>
                    <CardTitle>Review Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-gray-500">
                        Review management coming soon...
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default Reviews;
