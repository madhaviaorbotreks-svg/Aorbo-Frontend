import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Search, Filter, X, Plus, Mountain, Loader2, Save, GripVertical, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { apiAdmin } from "@/lib/api";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

// Sortable Row Component
const SortableRow = ({ item, getStatusBadge, onDelete, onEdit, isDeleting }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <TableRow ref={setNodeRef} style={style} className={isDragging ? 'shadow-lg' : ''}>
            <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                    <GripVertical 
                        className="h-4 w-4 cursor-grab text-gray-400 hover:text-gray-600" 
                        {...attributes} 
                        {...listeners}
                    />
                    {item.order}
                </div>
            </TableCell>
            <TableCell>{item.name}</TableCell>
            <TableCell>{item.description}</TableCell>
            <TableCell>{item.card_width}</TableCell>
            <TableCell>{item.card_height}</TableCell>
            <TableCell>
                {getStatusBadge(item.status)}
            </TableCell>
            <TableCell>{new Date(item.created_at).toLocaleDateString()}</TableCell>
            <TableCell>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onEdit(item)}
                        className="h-8 w-8 p-0"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDelete(item.id)}
                        disabled={isDeleting}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        {isDeleting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Trash2 className="h-4 w-4" />
                        )}
                    </Button>
                </div>
            </TableCell>
        </TableRow>
    );
};

const AdminBannerType = () => {
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        card_width: "fixed",
        card_height: "fixed",
        order: "",
        status: "inactive",
    });
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [bannerTypes, setBannerTypes] = useState([]);
    const [bannerTypesLoading, setBannerTypesLoading] = useState(false);
    const [isReordering, setIsReordering] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [bannerTypeToDelete, setBannerTypeToDelete] = useState(null);
    
    // Edit dialog states
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [editFormData, setEditFormData] = useState({
        name: "",
        description: "",
        card_width: "fixed",
        card_height: "fixed",
        order: "",
        status: "inactive",
    });
    const [updating, setUpdating] = useState(false);

    // Drag and drop sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );
    
    // Filter states
    const [filters, setFilters] = useState({
        name: '',
        status: 'all'
    });
    const [showFilters, setShowFilters] = useState(false);

    // Handle drag end for reordering
    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (active.id !== over.id) {
            const oldIndex = bannerTypes.findIndex(item => item.id === active.id);
            const newIndex = bannerTypes.findIndex(item => item.id === over.id);
            
            const newBannerTypes = arrayMove(bannerTypes, oldIndex, newIndex);
            setBannerTypes(newBannerTypes);
            
            // Update order in database
            await reorderBannerTypes(newBannerTypes);
        }
    };

    // Open delete confirmation dialog
    const openDeleteDialog = (id) => {
        const bannerType = bannerTypes.find(bt => bt.id === id);
        setBannerTypeToDelete(bannerType);
        setDeleteDialogOpen(true);
    };

    // Confirm delete banner type with order renumbering
    const confirmDeleteBannerType = async () => {
        if (!bannerTypeToDelete) return;

        try {
            setDeletingId(bannerTypeToDelete.id);
            
            const response = await apiAdmin.delete(`/api/admin/banner-types/${bannerTypeToDelete.id}`);
            
            if (response.success) {
                toast.success("Banner type deleted successfully and orders renumbered!");
                // Refresh the data to get updated order
                fetchBannerTypes();
                setDeleteDialogOpen(false);
                setBannerTypeToDelete(null);
            } else {
                toast.error("Failed to delete banner type");
            }
        } catch (error) {
            console.error("Error deleting banner type:", error);
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Failed to delete banner type");
            }
        } finally {
            setDeletingId(null);
        }
    };

    // Handle edit button click
    const handleEdit = (item) => {
        setEditingItem(item);
        setEditFormData({
            name: item.name || "",
            description: item.description || "",
            card_width: item.card_width || "fixed",
            card_height: item.card_height || "fixed",
            order: item.order || "",
            status: item.status || "inactive",
        });
        setEditDialogOpen(true);
    };

    // Handle edit form submission
    const handleEditSubmit = async (e) => {
        e.preventDefault();
        
        if (!editingItem) return;
        
        try {
            setUpdating(true);
            const response = await apiAdmin.put(`/api/admin/banner-types/${editingItem.id}`, editFormData);
            
            if (response.success) {
                toast.success("Banner type updated successfully!");
                setEditDialogOpen(false);
                setEditingItem(null);
                fetchBannerTypes(); // Refresh the list
            } else {
                toast.error(response.message || "Failed to update banner type");
            }
        } catch (error) {
            console.error("Error updating banner type:", error);
            toast.error("Failed to update banner type. Please try again.");
        } finally {
            setUpdating(false);
        }
    };

    // Reorder banner types API call
    const reorderBannerTypes = async (reorderedItems) => {
        try {
            setIsReordering(true);
            
            // Create array with proper sequential order numbers
            const reorderPayload = reorderedItems.map((item, index) => ({
                id: item.id,
                order: index + 1
            }));

            console.log("Reordering banner types:", reorderPayload);

            const response = await apiAdmin.post("/api/admin/banner-types/reorder", {
                reorderedItems: reorderPayload
            });

            if (response.success) {
                toast.success("Banner types reordered successfully!");
                // Refresh the data to get updated order
                fetchBannerTypes();
            } else {
                toast.error("Failed to reorder banner types");
                // Revert the local state
                fetchBannerTypes();
            }
        } catch (error) {
            console.error("Error reordering banner types:", error);
            toast.error("Failed to reorder banner types");
            // Revert the local state
            fetchBannerTypes();
        } finally {
            setIsReordering(false);
        }
    };

    // Fetch banner types from API
    const fetchBannerTypes = async () => {
        try {
            setBannerTypesLoading(true);
            
            // Build query parameters from filters
            const queryParams = new URLSearchParams();
            
            if (filters.status && filters.status !== 'all') {
                queryParams.append('status', filters.status);
            }
            
            if (filters.name && filters.name.trim()) {
                queryParams.append('search', filters.name.trim());
            }
            
            // Always sort by order (ascending) to show data in proper order
            queryParams.append('sortBy', 'order');
            queryParams.append('sortOrder', 'ASC');
            
            // Add pagination parameters to show more items
            queryParams.append('limit', '50');
            queryParams.append('page', '1');
            
            const url = `/api/admin/banner-types${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
            const response = await apiAdmin.get(url);
            
            if (response.success) {
                // Handle both response formats: {data: {bannerTypes: [...]}} and {data: [...]}
                const bannerTypesData = response.data.bannerTypes || response.data;
                setBannerTypes(Array.isArray(bannerTypesData) ? bannerTypesData : []);
            } else {
                toast.error("Failed to fetch banner types");
            }
        } catch (error) {
            console.error("Error fetching banner types:", error);
            toast.error("Failed to fetch banner types");
        } finally {
            setBannerTypesLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            setSaving(true);
            const response = await apiAdmin.post("/api/admin/banner-types", formData);
            
            if (response.success) {
                toast.success("Banner Type created successfully!");
                // Reset form
                setFormData({
                    name: "",
                    description: "",
                    card_width: "fixed",
                    card_height: "fixed",
                    order: "",
                    status: "inactive",
                });
                // Refresh the data
                fetchBannerTypes();
            } else {
                toast.error("Failed to create banner type");
            }
        } catch (error) {
            console.error("Error creating banner type:", error);
            // Check if error has a response with a message
            if (error.response && error.response.data && error.response.data.message) {
                toast.error(error.response.data.message);
            } else {
                toast.error("Failed to create banner type");
            }
        } finally {
            setSaving(false);
        }
    };

    // Filter functions
    const handleFilterChange = (key, value) => {
        setFilters(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const clearFilters = () => {
        setFilters({
            name: '',
            status: 'all'
        });
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            "active": "bg-green-100 text-green-800",
            "inactive": "bg-red-100 text-red-800",
        };
        
        return (
            <Badge className={statusConfig[status] || "bg-gray-100 text-gray-800"}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    // Apply filters when they change
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchBannerTypes();
        }, 500); // Debounce for 500ms

        return () => clearTimeout(timeoutId);
    }, [filters]);

    // Load banner types on component mount
    useEffect(() => {
        fetchBannerTypes();
    }, []);

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-gray-900">Banner Type Management</h1>
                </div>
                <p className="text-gray-600 text-base">Create and manage banner type categories</p>
            </div>
            
            <Tabs defaultValue="form" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="form">Form</TabsTrigger>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                </TabsList>

                <TabsContent value="form" className="space-y-6">
                    <Card className="shadow-medium border-0 bg-card/50 backdrop-blur-sm">
                        <CardHeader className="pb-4">
                            <CardTitle className="flex items-center gap-2 text-foreground">

                                Create Banner Type
                            </CardTitle>
                            <p className="text-sm text-muted-foreground">Define a new banner group for your trek categories</p>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Banner Type Name</Label>
                                        <Input
                                            id="name"
                                            placeholder="e.g., Top Treks, What's New"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                            className="bg-input/50 border-border/50 focus:bg-input"
                                        />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label htmlFor="order">Display Order (Optional)</Label>
                                        <Input
                                            id="order"
                                            type="number"
                                            min="1"
                                            placeholder="Leave empty for auto-assignment"
                                            value={formData.order}
                                            onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                                            className="bg-input/50 border-border/50 focus:bg-input"
                                        />
                                        <p className="text-xs text-gray-500">Leave empty to automatically assign the next available order number</p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        placeholder="Brief description of this banner type..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="bg-input/50 border-border/50 focus:bg-input min-h-[80px]"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label>Card Width</Label>
                                        <Select 
                                            value={formData.card_width} 
                                            onValueChange={(value) => 
                                                setFormData({ ...formData, card_width: value })
                                            }
                                        >
                                            <SelectTrigger className="bg-input/50 border-border/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="fixed">Fixed Width</SelectItem>
                                                <SelectItem value="fluid">Fluid Width</SelectItem>
                                                <SelectItem value="responsive">Responsive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Card Height</Label>
                                        <Select 
                                            value={formData.card_height} 
                                            onValueChange={(value) => 
                                                setFormData({ ...formData, card_height: value })
                                            }
                                        >
                                            <SelectTrigger className="bg-input/50 border-border/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="fixed">Fixed Height</SelectItem>
                                                <SelectItem value="auto">Auto Height</SelectItem>
                                                <SelectItem value="aspect-ratio">Aspect Ratio</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Status</Label>
                                        <Select 
                                            value={formData.status} 
                                            onValueChange={(value) => 
                                                setFormData({ ...formData, status: value })
                                            }
                                        >
                                            <SelectTrigger className="bg-input/50 border-border/50">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                                <SelectItem value="active">Active</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <Button 
                                    type="submit" 
                                    disabled={saving}
                                    className="w-full text-white shadow-soft"
                                    style={{ 
                                        backgroundColor: '#1F2937',
                                        '--hover-color': '#000000'
                                    }}
                                    onMouseEnter={(e) => e.target.style.backgroundColor = '#000000'}
                                    onMouseLeave={(e) => e.target.style.backgroundColor = '#1F2937'}
                                >
                                    {saving ? (
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    ) : (
                                        <Plus className="h-4 w-4 mr-2" />
                                    )}
                                    {saving ? "Creating..." : "Create Banner Type"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="overview" className="space-y-6">
                    {/* Filter Section */}
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="flex items-center gap-2">
                                    <Filter className="w-5 h-5" />
                                    Filters
                                </CardTitle>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowFilters(!showFilters)}
                                    >
                                        {showFilters ? <X className="w-4 h-4 mr-2" /> : <Filter className="w-4 h-4 mr-2" />}
                                        {showFilters ? 'Hide Filters' : 'Show Filters'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={clearFilters}
                                    >
                                        Clear All
                                    </Button>
                                </div>
                            </div>
                        </CardHeader>
                        {showFilters && (
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Banner Type Name</Label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="name"
                                                placeholder="Search banner type..."
                                                value={filters.name}
                                                onChange={(e) => handleFilterChange('name', e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select
                                            value={filters.status}
                                            onValueChange={(value) => handleFilterChange('status', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="All Status" />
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
                        )}
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Banner Types Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {bannerTypesLoading || isReordering ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                    <span>{isReordering ? "Reordering..." : "Loading banner types..."}</span>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Order</TableHead>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Description</TableHead>
                                            <TableHead>Card Width</TableHead>
                                            <TableHead>Card Height</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Created Date</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {bannerTypes.length > 0 ? (
                                            <DndContext
                                                sensors={sensors}
                                                collisionDetection={closestCenter}
                                                onDragEnd={handleDragEnd}
                                            >
                                                <SortableContext
                                                    items={bannerTypes.map(item => item.id)}
                                                    strategy={verticalListSortingStrategy}
                                                >
                                                    {bannerTypes.map((item) => (
                                                        <SortableRow
                                                            key={item.id}
                                                            item={item}
                                                            getStatusBadge={getStatusBadge}
                                                            onDelete={openDeleteDialog}
                                                            onEdit={handleEdit}
                                                            isDeleting={deletingId === item.id}
                                                        />
                                                    ))}
                                                </SortableContext>
                                            </DndContext>
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                                                    No banner types found
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Trash2 className="h-5 w-5 text-red-600" />
                            Delete Banner Type
                        </DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete <strong>"{bannerTypeToDelete?.name}"</strong>?
                            <br />
                            <br />
                            This action will:
                            <ul className="list-disc list-inside mt-2 space-y-1">
                                <li>Permanently remove this banner type</li>
                                <li>Automatically renumber the remaining banner types</li>
                                <li>Cannot be undone</li>
                            </ul>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="flex gap-2">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setDeleteDialogOpen(false);
                                setBannerTypeToDelete(null);
                            }}
                            disabled={deletingId !== null}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDeleteBannerType}
                            disabled={deletingId !== null}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {deletingId ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Edit className="h-5 w-5 text-blue-600" />
                            Edit Banner Type
                        </DialogTitle>
                        <DialogDescription>
                            Update the banner type information below.
                        </DialogDescription>
                    </DialogHeader>
                    
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">Name *</Label>
                            <Input
                                id="edit-name"
                                value={editFormData.name}
                                onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                                placeholder="Enter banner type name"
                                required
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="edit-description">Description</Label>
                            <Textarea
                                id="edit-description"
                                value={editFormData.description}
                                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                                placeholder="Enter description"
                                rows={3}
                            />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-card-width">Card Width</Label>
                                <Select
                                    value={editFormData.card_width}
                                    onValueChange={(value) => setEditFormData({ ...editFormData, card_width: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select width" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {/* Card Width Options - Updated */}
                                        <SelectItem value="fixed">Fixed Width</SelectItem>
                                        <SelectItem value="fluid">Fluid Width</SelectItem>
                                        <SelectItem value="responsive">Responsive</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="edit-card-height">Card Height</Label>
                                <Select
                                    value={editFormData.card_height}
                                    onValueChange={(value) => setEditFormData({ ...editFormData, card_height: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select height" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {/* Card Height Options - Updated */}
                                        <SelectItem value="fixed">Fixed Height</SelectItem>
                                        <SelectItem value="auto">Auto Height</SelectItem>
                                        <SelectItem value="aspect-ratio">Aspect Ratio</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="edit-order">Order</Label>
                            <Input
                                id="edit-order"
                                type="number"
                                value={editFormData.order}
                                onChange={(e) => setEditFormData({ ...editFormData, order: e.target.value })}
                                placeholder="Enter order number"
                            />
                        </div>
                        
                        <div className="space-y-2">
                            <Label htmlFor="edit-status">Status</Label>
                            <Select
                                value={editFormData.status}
                                onValueChange={(value) => setEditFormData({ ...editFormData, status: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <DialogFooter className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setEditDialogOpen(false);
                                    setEditingItem(null);
                                }}
                                disabled={updating}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={updating}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {updating ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4 mr-2" />
                                        Update
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AdminBannerType;
