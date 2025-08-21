import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    // Create socket connection
    const socketInstance = io(process.env.REACT_APP_WS_URL || 'http://localhost:5000', {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 3000,
      // Let Socket.IO negotiate transports (polling -> websocket upgrade) to improve compatibility
      // transports: ['websocket'],
      // upgrade: false,
    });

    setSocket(socketInstance);

    // Fetch initial notifications
    const fetchNotifications = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/notifications?limit=50', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setNotifications(data.items || []);
        }
      } catch (e) {
        console.warn('Failed to fetch notifications', e);
      }
    };
    fetchNotifications();

    // Connection established
    socketInstance.on('connect', () => {
      console.log('Connected to WebSocket server');
      setIsConnected(true);
      // Authenticate socket to join user-specific room
      const token = localStorage.getItem('token');
      if (token) {
        socketInstance.emit('auth', token);
      }
    });

    // Connection error
    socketInstance.on('connect_error', (error) => {
      console.error('Connection Error:', error);
      setIsConnected(false);
      
      // Try to reconnect after a delay
      setTimeout(() => {
        socketInstance.connect();
      }, 5000);
    });

    // Disconnected
    socketInstance.on('disconnect', (reason) => {
      console.log('Disconnected from WebSocket server:', reason);
      setIsConnected(false);
    });

    // Auth responses
    socketInstance.on('auth:ok', (data) => {
      console.log('Socket auth OK', data);
    });
    socketInstance.on('auth:error', (err) => {
      console.warn('Socket auth error', err);
    });

    // Notification events
    socketInstance.on('notification:new', (n) => {
      console.log('Notification received:', n);
      setNotifications((prev) => [n, ...prev]);
    });

    // Clean up on unmount
    return () => {
      if (socketInstance) {
        socketInstance.off('auth:ok');
        socketInstance.off('auth:error');
        socketInstance.off('notification:new');
        socketInstance.disconnect();
      }
    };
  }, []);

  // Re-authenticate socket when token changes after initial connection
  useEffect(() => {
    if (!socket) return;
    let lastToken = localStorage.getItem('token') || '';

    const maybeAuth = () => {
      const current = localStorage.getItem('token') || '';
      if (current && current !== lastToken) {
        lastToken = current;
        try {
          socket.emit('auth', current);
        } catch {}
      }
    };

    // Check on focus and periodically
    const onFocus = () => maybeAuth();
    window.addEventListener('focus', onFocus);
    const id = setInterval(maybeAuth, 3000);

    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(id);
    };
  }, [socket]);

  const refreshNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/notifications?limit=50', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.items || []);
      }
    } catch {}
  };

  const markNotificationRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications((prev) => prev.map(n => n._id === id ? { ...n, read: true } : n));
      }
    } catch {}
  };

  return (
    <SocketContext.Provider value={{ socket, isConnected, notifications, setNotifications, refreshNotifications, markNotificationRead }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;
