import React from "react"
import "./Sidebar.css"
import { RiHome5Line } from "react-icons/ri";
import { TbFriends } from "react-icons/tb";
import { IoMdSearch } from "react-icons/io";
import { FaRegUser } from "react-icons/fa";
import { useNavigate } from "react-router-dom"

const Sidebar = () => {
  const navigate = useNavigate()

  return (
    <div className="sidebar">
      <div className="sidebar-item" onClick={() => navigate("/")}>
        <RiHome5Line />
      </div>
      <div className="sidebar-item" onClick={() => navigate("/friends")}>
        <TbFriends />
      </div>
      <div className="sidebar-item" onClick={() => navigate("/search")}>
        <IoMdSearch />
      </div>
      <div className="sidebar-item" onClick={() => navigate("/me")}>
        <FaRegUser />
      </div>
    </div>
  )
}

export default Sidebar
