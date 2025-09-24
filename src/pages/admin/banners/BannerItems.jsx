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
import { Search, Filter, X, Plus, Image, Palette, ExternalLink, Loader2, Trash2, GripVertical } from "lucide-react";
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

// Sortable Row Component for Banner Items
const SortableBannerItemRow = ({ item, bannerTypes, getStatusBadge }) => {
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
            <TableCell className="flex items-center gap-2 font-medium">
                <GripVertical 
                    className="h-4 w-4 cursor-grab text-gray-400 hover:text-gray-600" 
                    {...attributes} 
                    {...listeners}
                />
                {item.priority}
            </TableCell>
            <TableCell>{item.title}</TableCell>
            <TableCell>{item.subtitle}</TableCell>
            <TableCell>
                {Array.isArray(bannerTypes) ? 
                    (bannerTypes.find(type => type.id === item.banner_type_id)?.name || 'Unknown') : 
                    'Loading...'
                }
            </TableCell>
            <TableCell>
                {getStatusBadge(item.status)}
            </TableCell>
            <TableCell>{new Date(item.created_at).toLocaleDateString()}</TableCell>
        </TableRow>
    );
};

const AdminBannerItems = () => {
    const [formData, setFormData] = useState({
        banner_type_id: 1,
        title: "",
        subtitle: "",
        icon_url: "",
        image_url: "",
        background_image: "",
        main_descriptions: [
            {
                id: 1,
                description: ""
            }
        ],
        dynamic_rows: [
            {
                id: 1,
                title: "",
                description: "",
                section: ""
            }
        ],
        style: {
            background_type: "gradient",
            background_colors: ["#1E90FF", "#00BFFF"],
            text_color: "#FFFFFF",
            alignment: "left",
        },
        cta: {
            text: "View More",
            link: "",
        },
        priority: "",
        status: "active",
    });
    const [previewStyle, setPreviewStyle] = useState(formData.style);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [bannerItems, setBannerItems] = useState([]);
    const [bannerItemsLoading, setBannerItemsLoading] = useState(false);
    const [bannerTypes, setBannerTypes] = useState([]);
    const [bannerTypesLoading, setBannerTypesLoading] = useState(false);
    const [isReordering, setIsReordering] = useState(false);

    // Drag and drop sensors
    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );
    
    // Filter states
    const [filters, setFilters] = useState({
        title: '',
        banner_type_id: 'all',
        status: 'all'
    });
    const [showFilters, setShowFilters] = useState(false);

    // Handle drag end for reordering banner items
    const handleDragEnd = async (event) => {
        const { active, over } = event;

        if (active.id !== over.id) {
            const oldIndex = bannerItems.findIndex(item => item.id === active.id);
            const newIndex = bannerItems.findIndex(item => item.id === over.id);
            
            const newBannerItems = arrayMove(bannerItems, oldIndex, newIndex);
            setBannerItems(newBannerItems);
            
            // Update priority in database
            await reorderBannerItems(newBannerItems);
        }
    };

    // Reorder banner items API call
    const reorderBannerItems = async (reorderedItems) => {
        try {
            setIsReordering(true);
            
            // Create array with proper sequential priority numbers
            const reorderPayload = reorderedItems.map((item, index) => ({
                id: item.id,
                priority: index + 1
            }));

            console.log("Reordering banner items:", reorderPayload);

            const response = await apiAdmin.post("/api/admin/banner-items/reorder", {
                reorderedItems: reorderPayload
            });

            if (response.success) {
                toast.success("Banner items reordered successfully!");
                // Refresh the data to get updated priority
                fetchBannerItems();
            } else {
                toast.error("Failed to reorder banner items");
                // Revert the local state
                fetchBannerItems();
            }
        } catch (error) {
            console.error("Error reordering banner items:", error);
            toast.error("Failed to reorder banner items");
            // Revert the local state
            fetchBannerItems();
        } finally {
            setIsReordering(false);
        }
    };

    // Fetch banner types for dropdown
    const fetchBannerTypes = async () => {
        try {
            setBannerTypesLoading(true);
            const response = await apiAdmin.get("/api/admin/banner-types/active");
            if (response.success) {
                setBannerTypes(response.data || []);
            } else {
                console.error("Failed to fetch banner types:", response.message);
                setBannerTypes([]);
            }
        } catch (error) {
            console.error("Error fetching banner types:", error);
            setBannerTypes([]);
            toast.error("Failed to load banner types");
        } finally {
            setBannerTypesLoading(false);
        }
    };

    // Fetch banner items from API
    const fetchBannerItems = async () => {
        try {
            setBannerItemsLoading(true);
            
            // Build query parameters from filters
            const queryParams = new URLSearchParams();
            
            if (filters.status && filters.status !== 'all') {
                queryParams.append('status', filters.status);
            }
            
            if (filters.banner_type_id && filters.banner_type_id !== 'all') {
                queryParams.append('banner_type_id', filters.banner_type_id);
            }
            
            if (filters.title) {
                queryParams.append('title', filters.title);
            }
            
            // Always sort by priority (ascending) to show data in proper order
            queryParams.append('sortBy', 'priority');
            queryParams.append('sortOrder', 'ASC');
            
            const url = `/api/admin/banner-items${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
            const response = await apiAdmin.get(url);
            
            if (response.success) {
                setBannerItems(response.data.bannerItems || []);
            } else {
                toast.error("Failed to fetch banner items");
            }
        } catch (error) {
            console.error("Error fetching banner items:", error);
            toast.error("Failed to fetch banner items");
        } finally {
            setBannerItemsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            setSaving(true);
            const response = await apiAdmin.post("/api/admin/banner-items", formData);
            
            if (response.success) {
                toast.success("Banner Item created successfully!");
                // Reset form
                setFormData({
                    banner_type_id: 1,
                    title: "",
                    subtitle: "",
                    icon_url: "",
                    image_url: "",
                    background_image: "",
                    main_descriptions: [
                        {
                            id: 1,
                            description: ""
                        }
                    ],
                    dynamic_rows: [
                        {
                            id: 1,
                            title: "",
                            description: "",
                            section: ""
                        }
                    ],
                    style: {
                        background_type: "gradient",
                        background_colors: ["#1E90FF", "#00BFFF"],
                        text_color: "#FFFFFF",
                        alignment: "left",
                    },
                    cta: {
                        text: "View More",
                        link: "",
                    },
                    priority: "",
                    status: "active",
                });
                setPreviewStyle({
                    background_type: "gradient",
                    background_colors: ["#1E90FF", "#00BFFF"],
                    text_color: "#FFFFFF",
                    alignment: "left",
                });
                // Refresh the data
                fetchBannerItems();
            } else {
                toast.error("Failed to create banner item");
            }
        } catch (error) {
            console.error("Error creating banner item:", error);
            toast.error("Failed to create banner item");
        } finally {
            setSaving(false);
        }
    };

    const getPreviewBackground = () => {
        if (previewStyle.background_type === "gradient") {
            return `linear-gradient(135deg, ${previewStyle.background_colors[0]}, ${previewStyle.background_colors[1] || previewStyle.background_colors[0]})`;
        } else if (previewStyle.background_type === "image" && formData.background_image) {
            return `url(${formData.background_image})`;
        }
        return previewStyle.background_colors[0] || "#1E90FF";
    };

    // Main descriptions functions
    const addMainDescription = () => {
        const newDescription = {
            id: Date.now(), // Simple unique ID
            description: ""
        };
        setFormData(prev => ({
            ...prev,
            main_descriptions: [...prev.main_descriptions, newDescription]
        }));
    };

    const removeMainDescription = (descId) => {
        setFormData(prev => ({
            ...prev,
            main_descriptions: prev.main_descriptions.filter(desc => desc.id !== descId)
        }));
    };

    const updateMainDescription = (descId, value) => {
        setFormData(prev => ({
            ...prev,
            main_descriptions: prev.main_descriptions.map(desc => 
                desc.id === descId ? { ...desc, description: value } : desc
            )
        }));
    };

    // Dynamic rows functions
    const addDynamicRow = () => {
        const newRow = {
            id: Date.now(), // Simple unique ID
            title: "",
            description: "",
            section: ""
        };
        setFormData(prev => ({
            ...prev,
            dynamic_rows: [...prev.dynamic_rows, newRow]
        }));
    };

    const removeDynamicRow = (rowId) => {
        setFormData(prev => ({
            ...prev,
            dynamic_rows: prev.dynamic_rows.filter(row => row.id !== rowId)
        }));
    };

    const updateDynamicRow = (rowId, field, value) => {
        setFormData(prev => ({
            ...prev,
            dynamic_rows: prev.dynamic_rows.map(row => 
                row.id === rowId ? { ...row, [field]: value } : row
            )
        }));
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
            title: '',
            banner_type_id: 'all',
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
            fetchBannerItems();
        }, 500); // Debounce for 500ms

        return () => clearTimeout(timeoutId);
    }, [filters]);

    // Load banner types and items on component mount
    useEffect(() => {
        fetchBannerTypes();
        fetchBannerItems();
    }, []);

    return (
        <div className="space-y-6">
            {/* Header Section */}
            <div className="space-y-2">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-gray-900">Banner Items Management</h1>
                </div>
                <p className="text-gray-600 text-base">Create and manage individual banner items</p>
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

                                Create Banner Item
                            </CardTitle>
                            <p className="text-sm text-muted-foreground">Add individual trek cards to your banner groups</p>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Basic Information */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                        <Palette className="h-4 w-4" />
                                        Basic Information
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="title">Title</Label>
                                            <Input
                                                id="title"
                                                placeholder="e.g., Ladakh Trek"
                                                value={formData.title}
                                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                required
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <Label htmlFor="subtitle">Subtitle</Label>
                                            <Input
                                                id="subtitle"
                                                placeholder="e.g., Snow adventures & scenic beauty"
                                                value={formData.subtitle}
                                                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="icon_url">Icon URL</Label>
                                            <Input
                                                id="icon_url"
                                                placeholder="https://cdn.example.com/mountain.svg"
                                                value={formData.icon_url}
                                                onChange={(e) => setFormData({ ...formData, icon_url: e.target.value })}
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <Label htmlFor="image_url">Image URL</Label>
                                            <Input
                                                id="image_url"
                                                placeholder="https://cdn.example.com/ladakh.png"
                                                value={formData.image_url}
                                                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Styling */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                        <Palette className="h-4 w-4" />
                                        Styling Options
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className="space-y-2">
                                            <Label>Background Type</Label>
                                            <Select 
                                                value={formData.style.background_type} 
                                                onValueChange={(value) => {
                                                    const newStyle = { ...formData.style, background_type: value };
                                                    setFormData({ ...formData, style: newStyle });
                                                    setPreviewStyle(newStyle);
                                                }}
                                            >
                                                <SelectTrigger className="bg-input/50 border-border/50">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="solid">Solid Color</SelectItem>
                                                    <SelectItem value="gradient">Gradient</SelectItem>
                                                    <SelectItem value="image">Image Background</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Text Color</Label>
                                            <Input
                                                type="color"
                                                value={formData.style.text_color}
                                                onChange={(e) => {
                                                    const newStyle = { ...formData.style, text_color: e.target.value };
                                                    setFormData({ ...formData, style: newStyle });
                                                    setPreviewStyle(newStyle);
                                                }}
                                                className="bg-input/50 border-border/50 h-10"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <Label>Text Alignment</Label>
                                            <Select 
                                                value={formData.style.alignment} 
                                                onValueChange={(value) => {
                                                    const newStyle = { ...formData.style, alignment: value };
                                                    setFormData({ ...formData, style: newStyle });
                                                    setPreviewStyle(newStyle);
                                                }}
                                            >
                                                <SelectTrigger className="bg-input/50 border-border/50">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="left">Left</SelectItem>
                                                    <SelectItem value="center">Center</SelectItem>
                                                    <SelectItem value="right">Right</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>

                                    {formData.style.background_type === "image" ? (
                                        <div className="space-y-2">
                                            <Label>Background Image URL</Label>
                                            <Input
                                                placeholder="https://cdn.example.com/background.jpg"
                                                value={formData.background_image || ""}
                                                onChange={(e) => setFormData({ ...formData, background_image: e.target.value })}
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>Primary Color</Label>
                                                <Input
                                                    type="color"
                                                    value={formData.style.background_colors[0]}
                                                    onChange={(e) => {
                                                        const newColors = [...formData.style.background_colors];
                                                        newColors[0] = e.target.value;
                                                        const newStyle = { ...formData.style, background_colors: newColors };
                                                        setFormData({ ...formData, style: newStyle });
                                                        setPreviewStyle(newStyle);
                                                    }}
                                                    className="bg-input/50 border-border/50 h-10"
                                                />
                                            </div>
                                            
                                            {formData.style.background_type === "gradient" && (
                                                <div className="space-y-2">
                                                    <Label>Secondary Color</Label>
                                                    <Input
                                                        type="color"
                                                        value={formData.style.background_colors[1] || "#00BFFF"}
                                                        onChange={(e) => {
                                                            const newColors = [...formData.style.background_colors];
                                                            newColors[1] = e.target.value;
                                                            const newStyle = { ...formData.style, background_colors: newColors };
                                                            setFormData({ ...formData, style: newStyle });
                                                            setPreviewStyle(newStyle);
                                                        }}
                                                        className="bg-input/50 border-border/50 h-10"
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Call to Action */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                        <ExternalLink className="h-4 w-4" />
                                        Call to Action
                                    </h3>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="cta_text">Button Text</Label>
                                            <Input
                                                id="cta_text"
                                                placeholder="View More"
                                                value={formData.cta.text}
                                                onChange={(e) => setFormData({ ...formData, cta: { ...formData.cta, text: e.target.value } })}
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <Label htmlFor="cta_link">Link URL</Label>
                                            <Input
                                                id="cta_link"
                                                placeholder="/treks/ladakh"
                                                value={formData.cta.link}
                                                onChange={(e) => setFormData({ ...formData, cta: { ...formData.cta, link: e.target.value } })}
                                                className="bg-input/50 border-border/50 focus:bg-input"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Meta Information */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="banner_type_id">Banner Type</Label>
                                        <Select
                                            value={formData.banner_type_id.toString()}
                                            onValueChange={(value) => setFormData({ ...formData, banner_type_id: parseInt(value) })}
                                            disabled={bannerTypesLoading}
                                        >
                                            <SelectTrigger className="bg-input/50 border-border/50">
                                                <SelectValue placeholder={bannerTypesLoading ? "Loading..." : "Select banner type"} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {bannerTypesLoading ? (
                                                    <SelectItem value="loading" disabled>Loading banner types...</SelectItem>
                                                ) : Array.isArray(bannerTypes) && bannerTypes.length > 0 ? (
                                                    bannerTypes.map((type) => (
                                                        <SelectItem key={type.id} value={type.id.toString()}>
                                                            {type.name}
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="no-data" disabled>No banner types available</SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="priority">Priority (Optional)</Label>
                                        <Input
                                            id="priority"
                                            type="number"
                                            min="1"
                                            placeholder="Leave empty for auto-assignment"
                                            value={formData.priority}
                                            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                            className="bg-input/50 border-border/50 focus:bg-input"
                                        />
                                        <p className="text-xs text-gray-500">Leave empty to automatically assign the next available priority number</p>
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
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                {/* Main Description Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                            <Palette className="h-4 w-4" />
                                            Main Description
                                        </h3>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addMainDescription}
                                            className="flex items-center gap-2"
                                        >
                                            <Plus className="h-4 w-4" />
                                            Add Description
                                        </Button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        {formData.main_descriptions.map((desc, index) => (
                                            <Card key={desc.id} className="p-4">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="text-sm font-medium text-foreground">
                                                        Description {index + 1}
                                                    </h4>
                                                    {formData.main_descriptions.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => removeMainDescription(desc.id)}
                                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                                
                                                <div className="space-y-2">
                                                    <Label htmlFor={`main-desc-${desc.id}`}>Description</Label>
                                                    <Textarea
                                                        id={`main-desc-${desc.id}`}
                                                        placeholder="Enter main description..."
                                                        value={desc.description}
                                                        onChange={(e) => updateMainDescription(desc.id, e.target.value)}
                                                        className="bg-input/50 border-border/50 focus:bg-input min-h-[100px]"
                                                    />
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                </div>

                                {/* Dynamic Rows Section */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                            <Palette className="h-4 w-4" />
                                            Dynamic Rows
                                        </h3>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={addDynamicRow}
                                            className="flex items-center gap-2"
                                        >
                                            <Plus className="h-4 w-4" />
                                            Add Row
                                        </Button>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        {formData.dynamic_rows.map((row, index) => (
                                            <Card key={row.id} className="p-4">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="text-sm font-medium text-foreground">
                                                        Row {index + 1}
                                                    </h4>
                                                    {formData.dynamic_rows.length > 1 && (
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => removeDynamicRow(row.id)}
                                                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    )}
                                                </div>
                                                
                                                <div className="space-y-4">
                                                    <div className="space-y-2">
                                                        <Label htmlFor={`section-${row.id}`}>Section</Label>
                                                        <Input
                                                            id={`section-${row.id}`}
                                                            placeholder="Enter section..."
                                                            value={row.section}
                                                            onChange={(e) => updateDynamicRow(row.id, 'section', e.target.value)}
                                                            className="bg-input/50 border-border/50 focus:bg-input"
                                                        />
                                                    </div>
                                                    
                                                    <div className="space-y-2">
                                                        <Label htmlFor={`title-${row.id}`}>Title</Label>
                                                        <Input
                                                            id={`title-${row.id}`}
                                                            placeholder="Enter title..."
                                                            value={row.title}
                                                            onChange={(e) => updateDynamicRow(row.id, 'title', e.target.value)}
                                                            className="bg-input/50 border-border/50 focus:bg-input"
                                                        />
                                                    </div>
                                                    
                                                    <div className="space-y-2">
                                                        <Label htmlFor={`description-${row.id}`}>Description</Label>
                                                        <Input
                                                            id={`description-${row.id}`}
                                                            placeholder="Enter description..."
                                                            value={row.description}
                                                            onChange={(e) => updateDynamicRow(row.id, 'description', e.target.value)}
                                                            className="bg-input/50 border-border/50 focus:bg-input"
                                                        />
                                                    </div>
                                                </div>
                                            </Card>
                                        ))}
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
                                    {saving ? "Creating..." : "Create Banner Item"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Live Preview */}
                    <Card className="shadow-medium border-0 bg-card/50 backdrop-blur-sm">
                        <CardHeader className="pb-4">
                            <CardTitle className="text-foreground">Live Preview</CardTitle>
                            <p className="text-sm text-muted-foreground">See how your banner will look</p>
                        </CardHeader>
                        <CardContent>
                            <div className="max-w-md mx-auto">
                                <div 
                                    className="rounded-lg p-6 shadow-soft transition-all duration-300"
                                    style={{ 
                                        background: getPreviewBackground(),
                                        backgroundSize: previewStyle.background_type === "image" ? "cover" : "auto",
                                        backgroundPosition: previewStyle.background_type === "image" ? "center" : "auto",
                                        backgroundRepeat: previewStyle.background_type === "image" ? "no-repeat" : "auto",
                                        color: previewStyle.text_color,
                                        textAlign: previewStyle.alignment
                                    }}
                                >
                                    <div className="space-y-3">
                                        {formData.icon_url && (
                                            <img src={formData.icon_url} alt="Icon" className="h-8 w-8" />
                                        )}
                                        <h3 className="text-lg font-bold">{formData.title || "Your Title Here"}</h3>
                                        <p className="text-sm opacity-90">{formData.subtitle || "Your subtitle here"}</p>
                                        {formData.cta.text && (
                                            <Button 
                                                size="sm" 
                                                variant="outline" 
                                                className="mt-4 bg-white/20 border-white/30 hover:bg-white/30"
                                                style={{ color: previewStyle.text_color }}
                                            >
                                                {formData.cta.text}
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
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
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="title">Title</Label>
                                        <div className="relative">
                                            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                            <Input
                                                id="title"
                                                placeholder="Search title..."
                                                value={filters.title}
                                                onChange={(e) => handleFilterChange('title', e.target.value)}
                                                className="pl-10"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="banner_type_id">Banner Type</Label>
                                        <Select
                                            value={filters.banner_type_id}
                                            onValueChange={(value) => handleFilterChange('banner_type_id', value)}
                                            disabled={bannerTypesLoading}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder={bannerTypesLoading ? "Loading..." : "All Types"} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="all">All Types</SelectItem>
                                                {bannerTypesLoading ? (
                                                    <SelectItem value="loading" disabled>Loading banner types...</SelectItem>
                                                ) : Array.isArray(bannerTypes) && bannerTypes.length > 0 ? (
                                                    bannerTypes.map((type) => (
                                                        <SelectItem key={type.id} value={type.id.toString()}>
                                                            {type.name}
                                                        </SelectItem>
                                                    ))
                                                ) : (
                                                    <SelectItem value="no-data" disabled>No banner types available</SelectItem>
                                                )}
                                            </SelectContent>
                                        </Select>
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
                            <CardTitle>Banner Items Overview</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {bannerItemsLoading || isReordering ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mr-2" />
                                    <span>{isReordering ? "Reordering..." : "Loading banner items..."}</span>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Priority</TableHead>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Subtitle</TableHead>
                                            <TableHead>Banner Type</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Created Date</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {bannerItems.length > 0 ? (
                                            <DndContext
                                                sensors={sensors}
                                                collisionDetection={closestCenter}
                                                onDragEnd={handleDragEnd}
                                            >
                                                <SortableContext
                                                    items={bannerItems.map(item => item.id)}
                                                    strategy={verticalListSortingStrategy}
                                                >
                                                    {bannerItems.map((item) => (
                                                        <SortableBannerItemRow
                                                            key={item.id}
                                                            item={item}
                                                            bannerTypes={bannerTypes}
                                                            getStatusBadge={getStatusBadge}
                                                        />
                                                    ))}
                                                </SortableContext>
                                            </DndContext>
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                                                    No banner items found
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
        </div>
    );
};

export default AdminBannerItems;
