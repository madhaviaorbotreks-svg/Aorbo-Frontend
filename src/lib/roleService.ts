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
    roleList: (params = {}) => {
        return apiCall(`/api/admin/role`);
    },
    userList: (params = {}) => {
        return apiCall(`/api/admin/user_register`);
    },
    createUser: (data={}) =>
        apiCall("/api/admin/user_register", {
            method: "POST", body: JSON.stringify({ data }),
        }),
    // deletePickupPoint: (id:string) => apiCall(`/api/vendor/vindetails/faq/${id}`, { method: "DELETE" }),
};
