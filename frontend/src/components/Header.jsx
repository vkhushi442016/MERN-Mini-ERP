import { LogOut, UserCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Welcome back!
        </h2>
        <p className="text-sm text-slate-500">
          Manage your business operations.
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <UserCircle size={25} className="text-slate-500" />
          <div>
            <p className="text-sm font-semibold text-slate-800">
              {user?.name}
            </p>
            <p className="text-xs capitalize text-slate-500">
              {user?.role}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </header>
  );
}