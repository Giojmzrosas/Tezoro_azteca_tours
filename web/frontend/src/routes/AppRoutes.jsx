import { Route, Routes } from 'react-router-dom'
import AboutPage from '../pages/AboutPage'
import CartPage from '../pages/CartPage'
import DetailPage from '../pages/DetailPage'
import FavoritesPage from '../pages/FavoritesPage'
import HomePage from '../pages/HomePage'
import LodgingPage from '../pages/LodgingPage'
import LodgingDetailPage from '../pages/LodgingDetailPage'
import LoginPage from '../pages/Login'
import MyTripsPage from '../pages/MisReservas'
import NotFoundPage from '../pages/NotFoundPage'
import OffersPage from '../pages/OffersPage'
import PackagesPage from '../pages/PackagesPage'
import PaymentPage from '../pages/PaymentPage'
import PaymentSuccessPage from '../pages/PaymentSuccessPage'
import ProfilePage from '../pages/ProfilePage'
import RegisterPage from '../pages/Registro'
import TripsPage from '../pages/Viajes'
import ProtectedRoute from './ProtectedRoute'

const protect = (page) => <ProtectedRoute>{page}</ProtectedRoute>

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />
      <Route path="/viajes" element={<TripsPage />} />
      <Route path="/resultados" element={<TripsPage />} />
      <Route path="/destino/:id" element={<DetailPage />} />
      <Route path="/paquetes" element={<PackagesPage />} />
      <Route path="/ofertas" element={<OffersPage />} />
      <Route path="/alojamiento" element={<LodgingPage />} />
      <Route path="/alojamiento/:id" element={<LodgingDetailPage />} />
      <Route path="/acerca" element={<AboutPage />} />
      <Route path="/favoritos" element={protect(<FavoritesPage />)} />
      <Route path="/perfil" element={protect(<ProfilePage />)} />
      <Route path="/mis-viajes" element={protect(<MyTripsPage />)} />
      <Route path="/carrito" element={protect(<CartPage />)} />
      <Route path="/pago" element={protect(<PaymentPage />)} />
      <Route path="/pago-exitoso/:id" element={protect(<PaymentSuccessPage />)} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
