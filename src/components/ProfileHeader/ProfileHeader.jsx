import React, { useState, useEffect, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { sendFriendRequest, cancelFriendRequest, unfriend, getFriendRequestStatus, acceptFriendRequest, rejectFriendRequest } from '../../services/api/friend.api.js'
import { getUserById, updateAvatar } from '../../services/api/user.api.js'
import { logout as apiLogout } from '../../services/api/auth.api.js'
import api from '../../utils/axios.js'
import useCurrentUser from '../../hooks/useCurrentUser.js'
import { AuthContext } from '../../context/AuthContext.jsx'
import './ProfileHeader.css'

const ProfileHeader = ({ userId }) => {
  const currentUser = useCurrentUser()
  const authCtx = useContext(AuthContext) || {}
  const setCurrentUser = authCtx.setCurrentUser
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const [isFriend, setIsFriend] = useState(false)
  const [isRequesting, setIsRequesting] = useState(false)
  const [requestId, setRequestId] = useState(null)
  const [isReceiver, setIsReceiver] = useState(false)

  useEffect(() => {
    let mounted = true

    const fetchUser = async () => {
      try {
        if (!mounted) return
        setLoading(true)
        const data = await getUserById(userId)
        if (!mounted) return
        setUser(data)

        if (currentUser && currentUser._id !== userId) {
          const statusRes = await getFriendRequestStatus(userId)
          if (!mounted) return
          const { status, requestId: rid, receiver } = statusRes || {}
          setRequestId(rid || null)

          if (status === 'accepted') {
            setIsFriend(true)
            setIsRequesting(false)
            setIsReceiver(false)
          } else if (status === 'pending') {
            setIsFriend(false)
            setIsRequesting(true)
            setIsReceiver(receiver === currentUser._id)
          } else {
            setIsFriend(false)
            setIsRequesting(false)
            setIsReceiver(false)
          }
        } else {
          setIsFriend(false)
          setIsRequesting(false)
          setIsReceiver(false)
        }
      } catch (err) {
        console.error('Failed to fetch user profile:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    fetchUser()

    return () => {
      mounted = false
    }
  }, [userId, currentUser])

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const updated = await updateAvatar(file)
      setUser(prev => ({ ...prev, avatar: updated?.avatar || prev?.avatar }))
    } catch (err) {
      console.error('Update avatar failed', err)
    }
  }

  const handleFriendToggle = async () => {
    try {
      if (isFriend) {
        await unfriend(user._id)
        setIsFriend(false)
      } else if (isRequesting && requestId) {
        await cancelFriendRequest(requestId)
        setIsRequesting(false)
        setRequestId(null)
      } else {
        const res = await sendFriendRequest(user._id)
        setIsRequesting(true)
        setRequestId(res?._id || null)
      }
    } catch (err) {
      console.error('Friend action failed', err)
    }
  }

  const handleAccept = async () => {
    try {
      await acceptFriendRequest(requestId)
      setIsFriend(true)
      setIsRequesting(false)
      setIsReceiver(false)
    } catch (err) {
      console.error('Accept friend request failed', err)
    }
  }

  const handleReject = async () => {
    try {
      await rejectFriendRequest(requestId)
      setIsFriend(false)
      setIsRequesting(false)
      setRequestId(null)
      setIsReceiver(false)
    } catch (err) {
      console.error('Reject friend request failed', err)
    }
  }

  const handleLogout = async () => {
    try {
      try {
        await apiLogout()
      } catch (innerErr) {
        console.warn('apiLogout failed', innerErr)
      }

      try { localStorage.removeItem('justLoggedIn') } catch (ignore) { void ignore }
      try { localStorage.removeItem('token') } catch (ignore2) { void ignore2 }

      try {
        if (api && api.defaults && api.defaults.headers && api.defaults.headers.common) {
          delete api.defaults.headers.common['Authorization']
        }
      } catch (ignore3) { void ignore3 }

      if (typeof setCurrentUser === 'function') {
        setCurrentUser(null)
      } else {
        try { window.dispatchEvent(new Event('justLoggedOut')) } catch (dispatchErr) { void dispatchErr }
      }

      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Logout failed', err)
    }
  }

  if (loading) return <p>Loading...</p>
  if (!user) return <p>User not found</p>

  const viewingOwn = currentUser && (currentUser._id === user._id)

  return (
    <div className="profile-header">
      {viewingOwn && (
        <button className="btn-logout fixed-logout" onClick={handleLogout} title="Đăng xuất">
          Đăng xuất
        </button>
      )}

      <div className="profile-top-row">
        <div className="avatar-wrapper">
          <img src={user.avatar || '/default-avatar.png'} className="profile-avatar" alt={user.username || 'avatar'} />
          {viewingOwn && (
            <label className="avatar-upload">
              <input type="file" onChange={handleAvatarChange} hidden />
              Cập nhật
            </label>
          )}
        </div>

        <div className="profile-meta">
          <h2 className="username">{user.username}</h2>
          <p className="bio">{user.bio || ''}</p>
        </div>

        <div className="profile-actions" aria-hidden="true" />
      </div>

      {currentUser?._id !== user._id && (
        <div className="friend-btn-wrapper">
          {isFriend ? (
            <button onClick={handleFriendToggle} className="friend-btn">Hủy bạn bè</button>
          ) : isRequesting ? (
            isReceiver ? (
              <>
                <button onClick={handleAccept} className="friend-btn accept">Chấp nhận</button>
                <button onClick={handleReject} className="friend-btn reject">Từ chối</button>
              </>
            ) : (
              <button onClick={handleFriendToggle} className="friend-btn">Đã gửi lời mời</button>
            )
          ) : (
            <button onClick={handleFriendToggle} className="friend-btn">Kết bạn</button>
          )}
        </div>
      )}
    </div>
  )
}

export default ProfileHeader
