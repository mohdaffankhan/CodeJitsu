import { useAuthStore } from "../store/useAuthStore";

type LogoutButtonProps = {
  children?: React.ReactNode;
};

function LogoutButton({ children }: LogoutButtonProps) {
  const { logout } = useAuthStore();
  const onLogout = async () => {
    await logout();
  };
  return (
    <button className="btn btn-primary" onClick={onLogout}>
      {children}
    </button>
  );
}

export default LogoutButton;
