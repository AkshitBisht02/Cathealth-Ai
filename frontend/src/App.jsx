import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import Landing from './pages/Landing/index';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import VitalScan from './pages/VitalScan/index';
import VisionCheck from './pages/VisionCheck/index';
import CatSpace from './pages/CatSpace/index';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/vitalscan" element={<VitalScan />} />
            <Route path="/visioncheck" element={<VisionCheck />} />
            <Route path="/catspace" element={<CatSpace />} />
          </Routes>
        </AnimatePresence>
      </BrowserRouter>
    </AuthProvider>
  );
}
