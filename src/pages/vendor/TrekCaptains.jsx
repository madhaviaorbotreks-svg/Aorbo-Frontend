import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
    Plus,
    Search,
    Edit,
    Trash2,
    Eye,
    User,
    Mail,
    Phone,
    CheckCircle2,
    XCircle,
    Users,
    Filter,
    MoreHorizontal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { apiVendor } from "@/lib/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Validation schema for captain form
const captainSchema = z.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
});
const TreksCaptains = () => {
    const [captains, setCaptains] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedCaptain, setSelectedCaptain] = useState(null);

    // Form for create/edit
    const form = useForm({
        resolver: zodResolver(captainSchema),
        defaultValues: {
            name: "",
            email: "",
            phone: "",
        },
    });

    // Load captains from API
    const loadCaptains = async () => {
        try {
            setLoading(true);
            const response = await apiVendor.getTrekCaptains();
            setCaptains(response.data);
        } catch (error) {
            console.error("Error loading captains:", error);
            toast.error("Failed to load captains. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCaptains();
    }, []);

    // Filter captains based on search and status
    const filteredCaptains = captains.filter((captain) => {
        const matchesSearch =
            searchTerm === "" ||
            captain.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            captain.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            captain.phone.includes(searchTerm);

        const matchesStatus =
            statusFilter === "all" || captain.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    // Handle create captain
    const handleCreateCaptain = async (data) => {
        try {
            const response = await apiVendor.createTrekCaptain(data);
            if (response.success) {
                toast.success("Captain created successfully!");
                setIsCreateDialogOpen(false);
                form.reset();
                loadCaptains();
            } else {
                toast.error(response.message || "Failed to create captain");
            }
        } catch (error) {
            console.error("Error creating captain:", error);
            toast.error("Failed to create captain: " + error.message);
        }
    };

    // Handle edit captain
    const handleEditCaptain = async (data) => {
        try {
            const response = await apiVendor.updateTrekCaptain(selectedCaptain.id, data);
            if (response.success) {
                toast.success("Captain updated successfully!");
                setIsEditDialogOpen(false);
                setSelectedCaptain(null);
                form.reset();
                loadCaptains();
            } else {
                toast.error(response.message || "Failed to update captain");
            }
        } catch (error) {
            console.error("Error updating captain:", error);
            toast.error("Failed to update captain: " + error.message);
        }
    };

    // Handle delete captain
    const handleDeleteCaptain = async () => {
        if (!selectedCaptain) return;

        try {
            const response = await apiVendor.deleteTrekCaptain(selectedCaptain.id);
            if (response.success) {
                toast.success("Captain deleted successfully!");
                setCaptains(captains.filter((c) => c.id !== selectedCaptain.id));
                setSelectedCaptain(null);
                setIsDeleteDialogOpen(false);
            } else {
                toast.error(response.message || "Failed to delete captain");
            }
        } catch (error) {
            console.error("Error deleting captain:", error);
            toast.error("Failed to delete captain: " + error.message);
        }
    };

    // Handle toggle status
    const handleToggleStatus = async (captain) => {
        try {
            const response = await apiVendor.toggleTrekCaptainStatus(captain.id);
            if (response.success) {
                const newStatus = response.data.status;
                setCaptains(
                    captains.map((c) =>
                        c.id === captain.id ? { ...c, status: newStatus } : c
                    )
                );
                toast.success(
                    `Captain ${newStatus === "active" ? "activated" : "deactivated"} successfully!`
                );
            } else {
                toast.error("Failed to update captain status");
            }
        } catch (error) {
            console.error("Error toggling captain status:", error);
            toast.error("Failed to update captain status: " + error.message);
        }
    };

    // Open edit dialog
    const openEditDialog = (captain) => {
        setSelectedCaptain(captain);
        form.reset({
            name: captain.name,
            email: captain.email,
            phone: captain.phone,
        });
        setIsEditDialogOpen(true);
    };

    // Open delete dialog
    const openDeleteDialog = (captain) => {
        setSelectedCaptain(captain);
        setIsDeleteDialogOpen(true);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h1 className="text-3xl font-bold tracking-tight">
                    Trek Captains
                </h1>
                <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Captain
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader className="pb-4">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Filter className="h-5 w-5" />
                        Filters
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Search</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name, email, or phone..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Status</label>
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Results Summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-sm text-muted-foreground">
                    Showing{" "}
                    <span className="font-medium text-foreground">
                        {filteredCaptains.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-medium text-foreground">
                        {captains.length}
                    </span>{" "}
                    captains
                </div>
                <div className="flex items-center gap-2">
                    {(searchTerm || statusFilter !== "all") && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                setSearchTerm("");
                                setStatusFilter("all");
                            }}
                        >
                            Clear Filters
                        </Button>
                    )}
                </div>
            </div>

            {/* Content */}
            {loading ? (
                <Card>
                    <CardContent className="flex justify-center items-center h-64">
                        <div className="text-center space-y-2">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                            <div className="text-lg text-muted-foreground">
                                Loading captains...
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : filteredCaptains.length === 0 ? (
                <Card>
                    <CardContent className="text-center py-16">
                        <div className="space-y-4">
                            <div className="text-6xl">👨‍✈️</div>
                            <div className="space-y-2">
                                <h3 className="text-lg font-semibold">
                                    {captains.length === 0
                                        ? "No captains found"
                                        : "No matching captains"}
                                </h3>
                                <p className="text-muted-foreground">
                                    {captains.length === 0
                                        ? "Add your first trek captain to get started!"
                                        : "Try adjusting your search criteria."}
                                </p>
                            </div>
                            {captains.length === 0 && (
                                <Button onClick={() => setIsCreateDialogOpen(true)}>
                                    <Plus className="h-4 w-4 mr-2" />
                                    Add Your First Captain
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <Card>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Captain</TableHead>
                                    <TableHead>Contact</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Created</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredCaptains.map((captain) => (
                                    <TableRow key={captain.id}>
                                        <TableCell>
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                    <User className="h-5 w-5 text-primary" />
                                                </div>
                                                <div>
                                                    <div className="font-medium">
                                                        {captain.name}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        ID: {captain.id}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="space-y-1">
                                                <div className="flex items-center text-sm">
                                                    <Mail className="h-4 w-4 mr-2 text-muted-foreground" />
                                                    {captain.email}
                                                </div>
                                                <div className="flex items-center text-sm">
                                                    <Phone className="h-4 w-4 mr-2 text-muted-foreground" />
                                                    {captain.phone}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    captain.status === "active"
                                                        ? "default"
                                                        : "secondary"
                                                }
                                            >
                                                {captain.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm text-muted-foreground">
                                                {new Date(captain.createdAt).toLocaleDateString()}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleToggleStatus(captain)}
                                                >
                                                    {captain.status === "active" ? (
                                                        <XCircle className="h-4 w-4" />
                                                    ) : (
                                                        <CheckCircle2 className="h-4 w-4" />
                                                    )}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => openEditDialog(captain)}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => openDeleteDialog(captain)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            )}

            {/* Create Captain Dialog */}
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add New Captain</DialogTitle>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleCreateCaptain)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter captain name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter email address" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone</FormLabel>
                                        <FormControl>
                                            <Input
                                                type="tel"
                                                placeholder="Enter phone number"
                                                className="w-full  pr-4 py-3 bg-white border border-slate-200 
                                                            rounded-lg focus:ring-2 focus:ring-green-500 
                                                            focus:border-transparent outline-none transition-all 
                                                            font-medium text-slate-900 placeholder:text-slate-400"
                                                {...field}
                                                onChange={(e) => {
                                                    let val = e.target.value.replace(/\D/g, "");
                                                    if (val === "") {
                                                    field.onChange("");
                                                    return;
                                                    }
                                                    if (val.length === 1 && !/^[6-9]$/.test(val)) {
                                                    return;
                                                    }
                                                    if (/^[6-9]/.test(val) && val.length <= 10) {
                                                    field.onChange(val);
                                                    }
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsCreateDialogOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Create Captain</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Edit Captain Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Captain</DialogTitle>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(handleEditCaptain)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter captain name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="email"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Email</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter email address" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Phone</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Enter phone number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsEditDialogOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit">Update Captain</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Captain</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p>
                            Are you sure you want to delete "{selectedCaptain?.name}"? This action
                            cannot be undone.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteCaptain}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default TreksCaptains; 