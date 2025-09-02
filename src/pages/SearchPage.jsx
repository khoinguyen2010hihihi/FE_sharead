import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { searchUsers, getAllUsers } from "../services/api/user.api.js"
import useCurrentUser from "../hooks/useCurrentUser.js"
import "./SearchPage.css"

const SearchPage = () => {
  const [q, setQ] = useState("")
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const currentUser = useCurrentUser()

  const fetchAll = async () => {
    setLoading(true)
    try {
      const data = await getAllUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error("getAllUsers error", err)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e?.preventDefault?.()
    if (!q || q.trim() === "") {
      fetchAll()
      return
    }
    setLoading(true)
    try {
      const res = await searchUsers(q.trim())
      setUsers(Array.isArray(res) ? res : [])
    } catch (err) {
      console.error("searchUsers error", err)
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  return (
    <div className="search-page">
      <h2>Tìm người dùng</h2>
      <form className="search-form" onSubmit={handleSearch}>
        <input
          placeholder="Nhập tên hoặc email..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <button type="submit">Tìm</button>
        <button
          type="button"
          onClick={() => {
            setQ("")
            fetchAll()
          }}
        >
          Làm mới
        </button>
      </form>

      {loading ? (
        <p>Đang tải...</p>
      ) : (
        <div className="search-results">
          {users.length === 0 ? (
            <p>Không tìm thấy người dùng.</p>
          ) : (
            users.map((u) => (
              <div className="user-row" key={u._id || u.id}>
                <Link to={`/user/${u._id || u.id}`} className="user-link">
                  <img
                    className="user-avatar"
                    src={u.avatar || "/default-avatar.png"}
                    alt={u.username || u.email || "user avatar"}
                    onError={(e) => (e.target.src = "/default-avatar.png")}
                  />
                  <div className="user-meta">
                    <div className="user-name">{u.username}</div>
                    <div className="user-username">{u.email}</div>
                  </div>
                </Link>
                {currentUser && currentUser._id === (u._id || u.id) ? (
                  <span className="me-label">Bạn</span>
                ) : null}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default SearchPage
