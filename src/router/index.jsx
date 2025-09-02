// src/router/index.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom"
import LoginPage from "../pages/LoginPage"
import RegisterPage from "../pages/RegisterPage"
import ProfilePage from "../pages/ProfilePage"
import HomePage from "../pages/HomePage"
import FriendRequestList from "../pages/FriendRequestList"
import MainLayout from "../layouts/MainLayout"
import SearchPage from "../pages/SearchPage"
import MePage from "../pages/MePage"

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="friend" element={<FriendRequestList />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="me" element={<MePage />} />
          <Route path="user/:userId" element={<ProfilePage />} />
        </Route>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter