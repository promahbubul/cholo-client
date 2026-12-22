// Shapes of the data the Express API sends back

export type Role = "customer" | "owner" | "admin";

export type User = {
  id: string;
  name: string;
  email: string;
  photo: string;
  role: Role;
};

export type PageMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// Every response from our server looks like this
export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta?: PageMeta;
};
