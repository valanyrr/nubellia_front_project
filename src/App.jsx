import { Navigate, Route, Routes } from 'react-router-dom';
import PublicSite from './pages/PublicSite.jsx';
import Admin from './pages/Admin.jsx';
import Login from './pages/Login.jsx';

function ProtectedAdmin() {
  const token = localStorage.getItem('salon_admin_token');
  return token ? <Admin /> : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicSite />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin/*" element={<ProtectedAdmin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
