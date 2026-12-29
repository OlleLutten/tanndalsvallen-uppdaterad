import { Navigate, Outlet, NavLink, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Mountain, LayoutDashboard, Home as HomeIcon, CalendarCheck, FileText, LogOut, MountainSnow, Settings, Pencil } from "lucide-react";

const AdminLayout = () => {
  const { user, isAdmin, loading, signOut } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Laddar...</div>;
  if (!user || !isAdmin) return <Navigate to="/admin/login" replace />;

  const links = [
    { to: "/admin", icon: LayoutDashboard, label: "Översikt", end: true },
    { to: "/admin/bookings", icon: CalendarCheck, label: "Bokningar", end: false },
    { to: "/admin/cabins", icon: HomeIcon, label: "Stugor", end: false },
    { to: "/admin/content", icon: FileText, label: "Innehåll", end: false },
    { to: "/admin/activities", icon: MountainSnow, label: "Aktiviteter", end: false },
    { to: "/admin/settings", icon: Settings, label: "Inställningar", end: false },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-secondary">
      {/* Sidebar */}
      <aside className="md:w-64 bg-card border-r border-border flex flex-col shrink-0">
        <div className="p-6 border-b border-border">
          <a href="/" className="flex items-center gap-2">
            <Mountain className="h-5 w-5 text-primary" />
            <span className="font-heading text-base font-bold text-primary">Tänndalsvallen</span>
          </a>
          <p className="text-xs text-muted-foreground mt-1">Admin</p>
        </div>
        <div className="p-3"><Link to="/" className="rounded-lg bg-primary text-primary-foreground flex items-center justify-center gap-2 p-3 font-semibold text-sm"><Pencil className="h-4 w-4"/> Öppna hemsidan</Link><p className="text-xs text-muted-foreground mt-2">Välj Redigera sidan på den sida du vill ändra.</p></div>
        <nav className="flex-1 p-3 flex flex-wrap md:block md:space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`
              }
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <button
            onClick={()=>signOut().catch(e=>alert(e.message))}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary w-full transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logga ut
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <div className="p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
