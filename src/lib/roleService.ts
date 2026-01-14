import { apiCall } from "./api";
interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: string;
  prefix: string;
}

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
}

export const apiRole = {
    login: (email="", password="", role_id="") =>
        apiCall("/api/admin/user_register/login", {
            method: "POST",
            body: JSON.stringify({ email, password, role_id }),
        }),
    logout: () =>
        apiCall("/api/vendor/auth/logout", {
            method: "POST",
        }),
    getProfile: () => apiCall("/api/vendor/auth/profile"),
    roleList: (params = {}) => {
        return apiCall(`/api/admin/role`);
    },
    userList: (params = {}) => {
        return apiCall(`/api/admin/user_register`);
    },
    createUser: (data={}) =>
        apiCall("/api/admin/user_register", {
            method: "POST", body: JSON.stringify(data),
        }),
    deleteUser: (id:number) => apiCall(`/api/admin/user_register/${id}`, { method: "DELETE" }),
    supportDashboard: (id:number,params = {}) => {
        const queryString = new URLSearchParams(params).toString();
        return apiCall(
            `/api/admin/support_dashboard/get_report/${id}${queryString ? `?${queryString}` : ""}`
        );
    },
};
