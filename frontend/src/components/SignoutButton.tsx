import { useAuthStore } from "@/store/useAuthStore";

type MyComponentProps = {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
};

const SignoutButton = ({ children, className = "", onClick }: MyComponentProps) => {
  const { signout } = useAuthStore();

  const onSignout = async () => {
    if (onClick) onClick(); // trigger passed click handler too
    await signout();
  };

  return (
    <button
      className={`text-red-500 hover:text-red-600 hover:underline ${className}`}
      onClick={onSignout}
    >
      {children}
    </button>
  );
};

export default SignoutButton;
