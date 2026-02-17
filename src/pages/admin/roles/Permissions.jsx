import { useEffect, useState } from "react";
import { useToast } from "../../../components/ui/use-toast";
import { apiRole } from "../../../lib/roleService";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "../../../components/ui/dialog";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { Label } from "../../../components/ui/label";
import { Checkbox } from "../../../components/ui/checkbox";
import { Badge } from "../../../components/ui/badge";
import { Loader2, Edit2, Trash2, Plus, ChevronDown, Check } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";

const AdminRolesPermissions = () => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    description: [],
  });
  const availableActions = ["add", "view", "edit", "delete"];
  const sidebarItems = [
    "Dashboard",
    "User Management",
    "Vendor Management",
    "Vendor Approval",
    "Vendor Performance",
    "Trek Listing",
    "Trek Inventory",
    "Finance",
    "Tax & Compliance",
    "Payout Management",
    "Coupon Management",
    "Customer Refund",
    "Omani FAQ Management",
    "Commission Manager",
    "Unified Support",
    "Reviews and Feedback",
    "Personalized Treks Admin",
    "Live Chat",
    "Support Dashboard",
    "Communications",
    "Activities",
    "Cancellation Policies",
  ];

  useEffect(() => {
    fetchPermissions();
  }, []);

  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const response = await apiRole.getPermission();
      if (response?.success) {
        setPermissions(response?.data || []);
      }
    } catch (error) {
      console.error("Error fetching permissions:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to load permissions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: [],
    });
    setEditingId(null);
  };

  const openAddDialog = () => {
    resetForm();
    setIsDialogOpen(true);
  };

  const openEditDialog = async (id) => {
    try {
      const response = await apiRole.getPermissionByID(id);
      if (response?.success) {
        setFormData({
          name: response.data.name,
          description: response.data.description || [],
        });
        setEditingId(id);
        setIsDialogOpen(true);
      }
    } catch (error) {
      console.error("Error fetching permission:", error);
      toast({
        title: "Error",
        description: "Failed to load permission details",
        variant: "destructive",
      });
    }
  };

  const handleNameChange = (value) => {
    setFormData({
      ...formData,
      name: value,
    });
  };

  const handleActionToggle = (action) => {
    const updatedDescription = formData.description.includes(action)
      ? formData.description.filter((a) => a !== action)
      : [...formData.description, action];
    setFormData({
      ...formData,
      description: updatedDescription,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Permission name is required",
        variant: "destructive",
      });
      return;
    }

    if (formData.description.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please select at least one action",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      let response;

      if (editingId) {
        // Update existing permission
        response = await apiRole.updatePermission(editingId, {
          name: formData.name.trim(),
          description: formData.description,
        });
      } else {
        // Create new permission
        response = await apiRole.addPermission({
          name: formData.name.trim(),
          description: formData.description,
        });
      }

      if (response?.success) {
        toast({
          title: "Success",
          description: editingId
            ? "Permission updated successfully"
            : "Permission created successfully",
        });
        setIsDialogOpen(false);
        resetForm();
        fetchPermissions();
      } else {
        toast({
          title: "Error",
          description: response?.message || "Failed to save permission",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving permission:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to save permission",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this permission?")) {
      try {
        const response = await apiRole.deletePermission(id);
        if (response?.success) {
          toast({
            title: "Success",
            description: "Permission deleted successfully",
          });
          fetchPermissions();
        } else {
          toast({
            title: "Error",
            description: response?.message || "Failed to delete permission",
            variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Error deleting permission:", error);
        toast({
          title: "Error",
          description: error?.message || "Failed to delete permission",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Permissions</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage system permissions and their associated actions for sidebar menu items
          </p>
        </div>
        <Button
          onClick={openAddDialog}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Permission
        </Button>
      </div>

      {/* Permissions Table */}
      <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left">
            <tr>
              <th className="px-4 py-3 font-semibold text-gray-700">Menu Item</th>
              <th className="px-4 py-3 font-semibold text-gray-700">Actions</th>
              <th className="px-4 py-3 font-semibold text-gray-700">
                Created At
              </th>
              <th className="px-4 py-3 font-semibold text-gray-700">
                Operations
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Loading permissions...</span>
                  </div>
                </td>
              </tr>
            ) : permissions.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  No permissions found. Create one to get started.
                </td>
              </tr>
            ) : (
              permissions.map((permission) => (
                <tr
                  key={permission.id}
                  className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="font-medium text-gray-800 bg-blue-50 px-3 py-1.5 rounded-md text-xs inline-block">
                      {permission.name}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {permission.description && permission.description.length > 0 ? (
                        permission.description.map((action) => (
                          <Badge
                            key={action}
                            variant="secondary"
                            className="text-xs bg-green-100 text-green-800 hover:bg-green-100"
                          >
                            {action}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-gray-400 text-xs">
                          No actions
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">
                    {new Date(permission.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditDialog(permission.id)}
                        className="text-blue-600 hover:text-blue-800 font-medium text-xs px-3 py-1.5 border border-blue-200 rounded-md hover:bg-blue-50 transition-colors flex items-center gap-1"
                      >
                        <Edit2 className="h-3 w-3" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(permission.id)}
                        className="text-red-600 hover:text-red-800 font-medium text-xs px-3 py-1.5 border border-red-200 rounded-md hover:bg-red-50 transition-colors flex items-center gap-1"
                      >
                        <Trash2 className="h-3 w-3" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Permission Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Permission" : "Add New Permission"}
            </DialogTitle>
            <DialogDescription>
              {editingId
                ? "Update the menu item and actions"
                : "Create a new permission by selecting a sidebar menu item and choosing actions"}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Permission Name Dropdown */}
            <div className="space-y-2">
              <Label htmlFor="name">Sidebar Menu Item *</Label>
              <Select value={formData.name} onValueChange={handleNameChange} disabled={isSubmitting}>
                <SelectTrigger id="name" className="w-full">
                  <SelectValue placeholder="Select a menu item..." />
                </SelectTrigger>
                <SelectContent className="max-h-48">
                  {sidebarItems.map((item) => (
                    <SelectItem key={item} value={item} className="cursor-pointer">
                      <div className="flex items-center gap-2">
                        <span>{item}</span>
                        {formData.name === item && (
                          <Check className="h-4 w-4 text-green-600" />
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500">
                Select the sidebar menu item for which you want to manage permissions
              </p>
            </div>

            {/* Actions Selection */}
            <div className="space-y-3">
              <Label>Select Actions *</Label>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                {availableActions.map((action) => (
                  <div key={action} className="flex items-center space-x-3">
                    <Checkbox
                      id={`action-${action}`}
                      checked={formData.description.includes(action)}
                      onCheckedChange={() => handleActionToggle(action)}
                      disabled={isSubmitting}
                      className="h-4 w-4"
                    />
                    <Label
                      htmlFor={`action-${action}`}
                      className="text-sm cursor-pointer flex-1 capitalize font-medium"
                    >
                      {action}
                    </Label>
                  </div>
                ))}
              </div>
              
              {formData.description.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-600">Selected Actions:</p>
                  <div className="flex flex-wrap gap-2">
                    {formData.description.map((action) => (
                      <Badge 
                        key={action} 
                        variant="default" 
                        className="text-xs bg-green-600 hover:bg-green-700"
                      >
                        {action}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              
              <p className="text-xs text-gray-500">
                Select at least one action to grant permission for this menu item
              </p>
            </div>

            {/* Dialog Footer */}
            <DialogFooter className="gap-2 mt-6 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsDialogOpen(false);
                  resetForm();
                }}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !formData.name}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    {editingId ? "Updating..." : "Creating..."}
                  </>
                ) : (
                  <>{editingId ? "Update Permission" : "Create Permission"}</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminRolesPermissions;