import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Login from './pages/Login';
import Home from './pages/Home';
import AdoptionList from './pages/AdoptionList';
import Vaccines from './pages/Vaccines';
import Chat from './pages/Chat';
import PetDetails from './pages/PetDetails';
import LostPets from './pages/LostPets';
import Dashboard from './pages/Dashboard';
import AdminModeration from './pages/AdminModeration';
import { getStoredUser } from './lib/auth';

function ProtectedRoute({ children }) {
  return getStoredUser() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/adoption/:type" element={<ProtectedRoute><AdoptionList /></ProtectedRoute>} />
        <Route path="/vaccines" element={<ProtectedRoute><Vaccines /></ProtectedRoute>} />
        <Route path="/chat/:room" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/pet/:id" element={<ProtectedRoute><PetDetails /></ProtectedRoute>} />
        <Route path="/lost-pets" element={<ProtectedRoute><LostPets /></ProtectedRoute>} />
        <Route path="/admin/moderation" element={<ProtectedRoute><AdminModeration /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
