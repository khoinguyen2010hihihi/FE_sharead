import React, { useEffect, useState } from "react";
import { getReceiverRequests, acceptFriendRequest, rejectFriendRequest, getFriends } from "../services/api/friend.api";
import useCurrentUser from "../hooks/useCurrentUser";
import './FriendRequestList.css'

const FriendRequestList = () => {
  const [requests, setRequests] = useState([]);
  const [friends, setFriends] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [error, setError] = useState(null);
  const currentUser = useCurrentUser();

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      setLoadingRequests(true);
      setLoadingFriends(true);

      try {
        const reqs = await getReceiverRequests();
        if (mounted) setRequests(Array.isArray(reqs) ? reqs : []);
      } catch (err) {
        console.error("getReceiverRequests error:", err);
        if (mounted) setRequests([]);
      } finally {
        if (mounted) setLoadingRequests(false);
      }

      try {
        const fr = await getFriends();
        if (mounted) setFriends(Array.isArray(fr) ? fr.map(item => item.friend || item) : []);
      } catch (err) {
        console.error("getFriends error:", err);
        if (mounted) setFriends([]);
      } finally {
        if (mounted) setLoadingFriends(false);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [currentUser]);

  const handleAccept = async (requestId) => {
    try {
      const updated = await acceptFriendRequest(requestId);
      // remove from pending
      setRequests(prev => prev.filter(r => !(r._id === requestId || r.id === requestId || (r._id && r._id.toString() === requestId))));
      // try to get sender user from the request object we had
      const found = requests.find(r => (r._id === requestId || r.id === requestId || (r._id && r._id.toString() === requestId)));
      const senderUser = found ? (found.sender || found) : (updated && (updated.sender || updated.receiver)) || null;

      if (senderUser) {
        setFriends(prev => {
          const id = senderUser._id || senderUser.id;
          if (!prev.some(p => (p && (p._id || p.id) === id))) {
            return [...prev, senderUser];
          }
          return prev;
        });
      } else {
        // fallback: re-fetch friends
        try {
          const fr = await getFriends();
          setFriends(Array.isArray(fr) ? fr.map(item => item.friend || item) : []);
        } catch (err) {
          console.error("getFriends error after accept:", err);
        }
      }
    } catch (err) {
      console.error("acceptFriendRequest error:", err);
      setError("Không thể chấp nhận lời mời. Vui lòng thử lại.");
    }
  };

  const handleReject = async (requestId) => {
    try {
      await rejectFriendRequest(requestId);
      setRequests(prev => prev.filter(r => !(r._id === requestId || r.id === requestId || (r._id && r._id.toString() === requestId))));
    } catch (err) {
      console.error("rejectFriendRequest error:", err);
      setError("Không thể từ chối lời mời. Vui lòng thử lại.");
    }
  };

  return (
    <div className="friend-requests-container">
      <h2 className="friend-requests-title">Lời mời kết bạn</h2>

      {error ? <div className="friend-requests-error">{error}</div> : null}

      <section className="pending-section">
        <h3>Chờ phê duyệt</h3>

        {loadingRequests ? (
          <div className="friend-requests-loading">Đang tải...</div>
        ) : (
          <>
            {requests.length === 0 ? (
              <div className="friend-requests-empty"><p>Không có lời mời nào</p></div>
            ) : (
              <ul className="friend-requests-list">
                {requests.map(req => {
                  const sender = req.sender || req;
                  const id = sender._id || sender.id;
                  return (
                    <li key={req._id || req.id || id} className="friend-request-item">
                      <div className="friend-request-user-info">
                        <img src={sender.avatar || '/default-avatar.png'} alt={sender.username} className="friend-request-avatar" />
                        <div className="friend-request-user-details">
                          <p className="friend-request-username">{sender.username}</p>
                        </div>
                      </div>

                      <div className="friend-request-actions">
                        <button className="friend-request-btn friend-request-accept" onClick={() => handleAccept(req._id || req.id || id)}>Chấp nhận</button>
                        <button className="friend-request-btn friend-request-reject" onClick={() => handleReject(req._id || req.id || id)}>Từ chối</button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </section>

      <section className="friends-section">
        <h3>Người đã kết bạn</h3>

        {loadingFriends ? (
          <div className="friend-requests-loading">Đang tải...</div>
        ) : (
          <>
            {friends.length === 0 ? (
              <div className="friend-requests-empty"><p>Chưa có bạn bè</p></div>
            ) : (
              <ul className="friends-list">
                {friends.map(f => {
                  const id = f._id || f.id;
                  return (
                    <li key={id} className="friend-item">
                      <img src={f.avatar || '/default-avatar.png'} alt={f.username} className="friend-request-avatar" />
                      <div className="meta">
                        <div className="username">{f.username}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default FriendRequestList;