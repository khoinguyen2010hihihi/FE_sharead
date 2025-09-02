// src/pages/MePage.jsx
import React, { useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../hooks/useAuth.js"

const MePage = () => {
  const { currentUser, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (loading) return
    if (currentUser && (currentUser._id || currentUser.id)) {
      navigate(`/user/${currentUser._id || currentUser.id}`)
    } else {
      navigate("/login")
    }
  }, [currentUser, loading, navigate])

  return <div>Đang chuyển tới trang cá nhân...</div>
}

export default MePage
