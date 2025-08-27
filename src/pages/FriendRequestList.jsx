import React from "react";
import { useEffect, useState } from "react";
import { getReceiverRequests } from "../services/api/friend.api";
import useCurrentUser from "../hooks/useCurrentUser";
import './FriendRequestList.css'

const FriendRequestList = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const currentUser = useCurrentUser();

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const data = await getReceiverRequests();
        setRequests(data);
      } catch (err) {
        console.error(err);
        setError("Lỗi khi tải danh sách lời mời kết bạn");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  if (loading) return <div className="friend-requests-loading">Đang tải...</div>;
  if (error) return <div className="friend-requests-error">{error}</div>;

  return (
    <div className="friend-requests-container">
      <h2 className="friend-requests-title">Danh sách lời mời kết bạn</h2>
      {requests.length === 0 ? (
        <div className="friend-requests-empty">
          <p>Không có lời mời kết bạn nào</p>
        </div>
      ) : (
        <ul className="friend-requests-list">
          {requests.map((req) => (
            <li key={req._id} className="friend-request-item">
              <div className="friend-request-user-info">
                <img 
                  src={req.sender?.avatar} 
                  alt={`${req.sender?.username} avatar`}
                  className="friend-request-avatar"
                />
                <div className="friend-request-user-details">
                  <p className="friend-request-username">{req.sender?.username}</p>
                </div>
              </div>
              
              <div className="friend-request-actions">
                <button className="friend-request-btn friend-request-accept">
                  Chấp nhận
                </button>
                <button className="friend-request-btn friend-request-reject">
                  Từ chối
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default FriendRequestList;