import { useAuthStore } from "../store/useAuthStore";

type LogoutButtonProps = {
  children?: React.ReactNode;
  className?: string;
};

function LogoutButton({ children, className }: LogoutButtonProps) {
  const { logout } = useAuthStore();
  const onLogout = async () => {
    await logout();
  };
  return (
    <button className={`btn btn-primary ${className ?? ""}`.trim()} onClick={onLogout}>
      {children}
    </button>
  );
}

export default LogoutButton;
