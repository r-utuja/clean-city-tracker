import { ClipboardList, Map, PlusCircle, ShieldCheck, Users, UserPlus, BarChart3 } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';

export default function Sidebar() {
  const { user } = useAuth();

  const links = [];

  if (!user) {
    links.push({ to: '/login', label: 'Sign In', icon: Map });
    links.push({ to: '/register', label: 'Register', icon: UserPlus });
  } else if (user.role === 'CITIZEN') {
    links.push({ to: '/citizen', label: 'My Complaints', icon: Users });
    links.push({ to: '/report', label: 'Report Issue', icon: PlusCircle });
    links.push({ to: '/analytics', label: 'Analytics', icon: BarChart3 });
  } else if (user.role === 'MANAGER') {
    links.push({ to: '/manager', label: 'Operations', icon: ShieldCheck });
    links.push({ to: '/assign', label: 'Assign Team', icon: ClipboardList });
    links.push({ to: '/routes', label: 'Operations Map', icon: Map });
    links.push({ to: '/analytics', label: 'Dashboard Stats', icon: BarChart3 });
  }

  return (
    <aside className="sidebar">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}>
          <Icon size={18} />
          <span>{label}</span>
        </NavLink>
      ))}
    </aside>
  );
}
