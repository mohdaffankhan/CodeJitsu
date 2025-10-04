export interface authUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: "ADMIN" | "USER";
  password: string;
  createdAt: string;
  updatedAt: string;
}
