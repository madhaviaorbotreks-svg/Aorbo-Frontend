import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, Shield, Plus, Edit2, Trash2,
  Loader2, Check, X,
  ChevronDown, Lock, RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from 'sonner';
import { apiRole } from '../../../lib/roleService';

const AdminRolesActivity = () => {
  const [state, setState] = useState({
    roles: [],
    permissions: [],
    userPermissions: [],
    isLoading: true,
    isSubmitting: false,
    filters: { searchTerm: '' },
    // Modal state
    showModal: false,
    isEditMode: false,
    selectedRole: null,
    selectedPermissions: [],
    selectedPrefix: '',
    isDropdownOpen: false,
  });

  // ========== INITIALIZATION ==========
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));

      const rolesRes = await apiRole.roleList({});
      const permissionsRes = await apiRole.getPermission({});
      const userPermissionsRes = await apiRole.getAllUSer();
      const updateRole = rolesRes?.success ? rolesRes.data?.filter(role => ![1, 2].includes(role.id)) || [] : [];

      setState(prev => ({
        ...prev,
        roles: updateRole,
        permissions: permissionsRes?.success ? permissionsRes?.data || [] : [],
        userPermissions: userPermissionsRes?.success ? userPermissionsRes?.data || [] : [],
      }));

      toast.success('Data loaded successfully');
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load data');
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, []);

  // ========== FILTERING ==========
  const filteredUserPermissions = useCallback(() => {
    if (!state.filters.searchTerm) return state.userPermissions;
    const searchLower = state.filters.searchTerm.toLowerCase();
    return state.userPermissions.filter(up =>
      up.user_id?.toString().includes(searchLower) ||
      up.role?.name?.toLowerCase().includes(searchLower)
    );
  }, [state.userPermissions, state.filters.searchTerm]);

  // ========== MODAL HANDLERS ==========
  const handleOpenModal = () => {
    setState(prev => ({
      ...prev,
      showModal: true,
      isEditMode: false,
      selectedRole: null,
      selectedPermissions: [],
      selectedPrefix: '',
      isDropdownOpen: false,
    }));
  };

  const handleOpenEditModal = (role, existingPermissions = []) => {
    setState(prev => ({
      ...prev,
      showModal: true,
      isEditMode: true,
      selectedRole: role,
      selectedPermissions: existingPermissions,
      selectedPrefix: role?.prefix?.[0] || '',
      isDropdownOpen: false,
    }));
  };

  const handleCloseModal = () => {
    setState(prev => ({
      ...prev,
      showModal: false,
      isEditMode: false,
      selectedRole: null,
      selectedPermissions: [],
      selectedPrefix: '',
      isDropdownOpen: false,
    }));
  };

  // ========== ROLE SELECTION ==========
  const handleSelectRole = (role) => {
    setState(prev => ({
      ...prev,
      selectedRole: role,
      isDropdownOpen: false,
      selectedPermissions: [],
      selectedPrefix: role?.prefix?.length > 0 ? role.prefix[0] : '',
    }));
  };

  // ========== PERMISSION TOGGLE ==========
  const handleTogglePermission = (permissionId) => {
    setState(prev => ({
      ...prev,
      selectedPermissions: prev.selectedPermissions.includes(permissionId)
        ? prev.selectedPermissions.filter(id => id !== permissionId)
        : [...prev.selectedPermissions, permissionId],
    }));
  };

  // ========== SELECT ALL PERMISSIONS ==========
  const handleSelectAllPermissions = () => {
    const allIds = state.permissions.map(p => p.id);
    const allSelected = allIds.every(id => state.selectedPermissions.includes(id));
    setState(prev => ({
      ...prev,
      selectedPermissions: allSelected ? [] : allIds,
    }));
  };

  // ========== ASSIGN / UPDATE PERMISSIONS ==========
  const handleSubmitPermissions = async () => {
    if (!state.selectedRole || state.selectedPermissions.length === 0) {
      toast.error('Please select a role and at least one permission');
      return;
    }

    setState(prev => ({ ...prev, isSubmitting: true }));
    try {
      const payload = {
        role_id: state.selectedRole.id,
        permission_id: JSON.stringify(
          Array.isArray(state.selectedPermissions)
            ? state.selectedPermissions
            : [state.selectedPermissions]
        ),
        pre_fix: state.selectedPrefix,
      };

      const response = state.isEditMode
        ? await apiRole.updateAssignPermission(payload)
        : await apiRole.assignPermission(payload);

      if (response?.success) {
        toast.success(response?.message || `Permissions ${state.isEditMode ? 'updated' : 'assigned'} successfully`);
        await fetchAllData();
        handleCloseModal();
      } else {
        toast.error(response?.message || `Failed to ${state.isEditMode ? 'update' : 'assign'} permissions`);
      }
    } catch (error) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  };

  // ========== REMOVE ALL PERMISSIONS ==========
  const handleRemoveAllPermissions = async (roleId) => {
    if (!window.confirm('Are you sure you want to remove all permissions for this role?')) return;

    setState(prev => ({ ...prev, isSubmitting: true }));
    try {
      const response = await apiRole.removeAllPermission(String(roleId));
      if (response?.success) {
        toast.success(response?.message || 'All permissions removed successfully');
        await fetchAllData();
      } else {
        toast.error(response?.message || 'Failed to remove permissions');
      }
    } catch (error) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  };

  // ========== LOADING STATE ==========
  if (state.isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="animate-spin text-blue-600 mx-auto mb-4" size={40} />
          <p className="text-slate-600">Loading data...</p>
        </div>
      </div>
    );
  }

  const filteredUserPermissionsList = filteredUserPermissions();
  const allPermissionsSelected =
    state.permissions.length > 0 &&
    state.permissions.every(p => state.selectedPermissions.includes(p.id));

  return (
    <div className="space-y-6 p-6 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Role & Permission Management</h1>
          <p className="text-slate-600 mt-1">Manage role permissions and assignments</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchAllData}
            disabled={state.isLoading}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw size={18} />
            Refresh
          </button>
          <button
            onClick={handleOpenModal}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
          >
            <Plus size={18} />
            Assign Permission
          </button>
        </div>
      </div>

      {/* Permission Assignments Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Permission Assignments ({filteredUserPermissionsList.length})
          </CardTitle>
          <div className="mt-4">
            <input
              type="text"
              placeholder="Search by user ID or role..."
              value={state.filters.searchTerm}
              onChange={(e) => setState(prev => ({
                ...prev,
                filters: { ...prev.filters, searchTerm: e.target.value }
              }))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-100 border-b border-slate-300">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Role</th>
                  <th className="text-left px-4 py-3 font-semibold">Permissions</th>
                  <th className="text-center px-4 py-3 font-semibold">Count</th>
                  <th className="text-center px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUserPermissionsList.length > 0 ? (
                  filteredUserPermissionsList.map((up, idx) => (
                    <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="px-3 py-1 bg-blue-100 text-blue-900 text-xs rounded-full font-medium">
                          {up.role?.name}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {up.permissions?.slice(0, 3).map(p => (
                            <span key={p.id} className="px-2 py-1 bg-green-100 text-green-900 text-xs rounded">
                              {p.name}
                            </span>
                          ))}
                          {up.permissions?.length > 3 && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-900 text-xs rounded">
                              +{up.permissions.length - 3} more
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-purple-600">{up.permissions?.length ?? 0}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              const role = state.roles.find(r => r.id === up.role?.id);
                              if (role) {
                                handleOpenEditModal(role, up.permissions?.map(p => p.id) || []);
                              }
                            }}
                            className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded text-xs font-semibold transition-colors flex items-center gap-1"
                          >
                            <Edit2 size={14} />
                            Edit
                          </button>
                          <button
                            onClick={() => handleRemoveAllPermissions(up.role?.id)}
                            disabled={state.isSubmitting}
                            className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 rounded text-xs font-semibold transition-colors flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 size={14} />
                            Remove All
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center px-4 py-6 text-slate-500">
                      No permission assignments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Permission Assignment / Edit Modal */}
      {state.showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b sticky top-0 bg-white z-10">
              <CardTitle className="flex items-center gap-2">
                <Lock size={20} />
                {state.isEditMode ? 'Edit Role Permissions' : 'Assign Permissions to Role'}
              </CardTitle>
              <button onClick={handleCloseModal} className="p-1 hover:bg-slate-100 rounded">
                <X size={20} />
              </button>
            </CardHeader>

            <CardContent className="pt-6 space-y-4">
              {/* Role Selection — locked in edit mode */}
              <div className="relative">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Role <span className="text-red-500">*</span>
                </label>

                {state.isEditMode ? (
                  <div className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 flex items-center justify-between cursor-not-allowed">
                    <span className="text-slate-700 font-medium capitalize">
                      {state.selectedRole?.name} (#{state.selectedRole?.id})
                    </span>
                    <Lock size={16} className="text-slate-400" />
                  </div>
                ) : (
                  <div className="relative">
                    <button
                      onClick={() => setState(prev => ({ ...prev, isDropdownOpen: !prev.isDropdownOpen }))}
                      className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white text-left flex items-center justify-between focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <span className={state.selectedRole ? 'text-slate-900' : 'text-slate-500'}>
                        {state.selectedRole
                          ? `${state.selectedRole.name} (#${state.selectedRole.id})`
                          : 'Choose a role...'}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`transition-transform ${state.isDropdownOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {state.isDropdownOpen && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-300 rounded-lg shadow-lg z-20 max-h-64 overflow-y-auto">
                        {state.roles.length > 0 ? (
                          state.roles.map(role => (
                            <button
                              key={role.id}
                              onClick={() => handleSelectRole(role)}
                              className="w-full text-left px-4 py-2 hover:bg-blue-50 border-b border-slate-200 last:border-0 transition-colors"
                            >
                              <div className="font-semibold text-slate-900 capitalize">{role.name}</div>
                              <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                                <span>#{role.id}</span>
                                {role.description && <span>• {role.description}</span>}
                                {role.prefix?.length > 0 && (
                                  <span className="flex gap-1">
                                    {role.prefix.map((p, i) => (
                                      <span key={i} className="px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                                        {p}
                                      </span>
                                    ))}
                                  </span>
                                )}
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-slate-500 text-sm">No roles available</div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {state.selectedRole && (
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Prefix
                  </label>
                  {state.isEditMode ? (
                    <div className="w-full px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 min-h-[42px] flex items-center cursor-not-allowed">
                      {state.selectedPrefix ? (
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-600 text-xs rounded-full">
                          {state.selectedPrefix}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-sm">No prefix assigned</span>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2 p-3 border border-slate-300 rounded-lg bg-white min-h-[42px]">
                      {state.selectedRole?.prefix?.length > 0 ? (
                        state.selectedRole.prefix.map((p, i) => (
                          <label key={i} className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="radio"
                              name="rolePrefix"
                              value={p}
                              checked={state.selectedPrefix === p}
                              onChange={() =>
                                setState(prev => ({
                                  ...prev,
                                  selectedPrefix: p,   // plain string
                                }))
                              }
                              className="cursor-pointer w-4 h-4"
                            />
                            <span className={`px-2 py-0.5 text-xs rounded-full font-medium transition-colors
                              ${state.selectedPrefix === p
                                ? 'bg-blue-600 text-white'
                                : 'bg-blue-100 text-blue-800'
                              }`}>
                              {p}
                            </span>
                          </label>
                        ))
                      ) : (
                        <span className="text-slate-400 text-sm">No prefixes available for this role</span>
                      )}
                    </div>
                  )}
                </div>
              )}
              {/* Permissions Multi-Select */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Select Permissions <span className="text-red-500">*</span>
                  </label>
                  <button
                    onClick={handleSelectAllPermissions}
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium underline"
                  >
                    {allPermissionsSelected ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className="space-y-1 max-h-64 overflow-y-auto border border-slate-300 rounded-lg p-3 bg-white">
                  {state.permissions.length > 0 ? (
                    state.permissions.map(permission => (
                      <label
                        key={permission.id}
                        className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-2 rounded transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={state.selectedPermissions.includes(permission.id)}
                          onChange={() => handleTogglePermission(permission.id)}
                          className="rounded cursor-pointer w-4 h-4 mt-0.5"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-slate-900">{permission.name}</span>
                          {permission.description && (
                            <p className="text-xs text-slate-500">
                              {Array.isArray(permission.description)
                                ? permission.description.join(', ')
                                : permission.description}
                            </p>
                          )}
                        </div>
                      </label>
                    ))
                  ) : (
                    <p className="text-slate-500 text-sm py-4 text-center">No permissions available</p>
                  )}
                </div>
              </div>

              {/* Selected Summary */}
              {state.selectedPermissions.length > 0 && (
                <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                  <p className="text-sm font-semibold text-green-900 mb-2">
                    Selected: {state.selectedPermissions.length} permission{state.selectedPermissions.length !== 1 ? 's' : ''}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {state.permissions
                      .filter(p => state.selectedPermissions.includes(p.id))
                      .map(p => (
                        <span key={p.id} className="px-2 py-1 bg-green-200 text-green-900 text-xs rounded flex items-center gap-1">
                          {p.name}
                          <button
                            onClick={() => handleTogglePermission(p.id)}
                            className="hover:text-red-600 transition-colors"
                          >
                            <X size={10} />
                          </button>
                        </span>
                      ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 pt-4 border-t sticky bottom-0 bg-white pb-1">
                <button
                  onClick={handleCloseModal}
                  className="flex-1 px-4 py-2 bg-slate-200 text-slate-900 rounded-lg hover:bg-slate-300 font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitPermissions}
                  disabled={state.isSubmitting || !state.selectedRole || state.selectedPermissions.length === 0}
                  className={`flex-1 px-4 py-2 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed
                    ${state.isEditMode
                      ? 'bg-amber-500 hover:bg-amber-600'
                      : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                  {state.isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      {state.isEditMode ? 'Updating...' : 'Assigning...'}
                    </>
                  ) : (
                    <>
                      <Check size={16} />
                      {state.isEditMode ? 'Update Permissions' : 'Assign Permissions'}
                    </>
                  )}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default AdminRolesActivity;