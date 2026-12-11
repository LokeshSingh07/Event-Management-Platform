import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, PlusCircle, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getMediaUrl } from '../api/client';

export default function Navbar() {
  const { organization, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to={organization ? '/dashboard' : '/'} className="flex items-center gap-2 font-bold text-lg text-gray-900">
          <CalendarDays className="w-6 h-6 text-blue-600" />
          <span>EventHub</span>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5">
          {organization ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-1.5 text-sm font-medium text-gray-700 hover:text-blue-600"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <Link
                to="/events/new"
                className="flex items-center gap-1.5 text-sm font-medium bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Event</span>
              </Link>
              <div className="flex items-center gap-2 pl-2 border-l border-gray-200">
                {organization.logo ? (
                  <img
                    src={getMediaUrl(organization.logo)}
                    alt={organization.name}
                    className="w-8 h-8 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold">
                    {organization.name?.[0]?.toUpperCase() || 'O'}
                  </div>
                )}
                <span className="text-sm font-medium text-gray-800 hidden md:inline">{organization.name}</span>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-1.5 text-gray-500 hover:text-red-600 rounded-md hover:bg-gray-100"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-blue-600">
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-medium bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
