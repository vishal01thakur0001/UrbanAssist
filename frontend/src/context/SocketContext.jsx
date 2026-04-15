import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';
import api from '../services/api';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (user) {
      api.get('/notifications').then(({ data }) => {
        setNotifications(data.notifications || []);
      }).catch(err => console.error('Failed to load notifications', err));
    } else {
      setNotifications([]);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      const newSocket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000');
      
      newSocket.on('connect', () => {
        newSocket.emit('register', user._id);
      });

      newSocket.on('new_notification', (notif) => {
        setNotifications(prev => [notif, ...prev]);
        
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-sm w-full bg-dark-700 shadow-lg rounded-xl pointer-events-auto flex ring-1 ring-white/10 overflow-hidden`}>
            <div className="flex-1 w-0 p-4">
              <div className="flex items-start">
                <div className="flex-1">
                  <p className="text-sm font-bold text-white">{notif.title}</p>
                  <p className="mt-1 text-sm text-white/60">{notif.message}</p>
                </div>
              </div>
            </div>
            <div className="flex border-l border-white/5 bg-dark-800">
              <button
                onClick={() => toast.dismiss(t.id)}
                className="w-full border border-transparent rounded-none px-4 py-2 flex items-center justify-center text-sm font-medium text-brand-400 hover:text-brand-300 hover:bg-white/5 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        ), { duration: 5000 });
      });

      setSocket(newSocket);
      return () => newSocket.disconnect();
    }
  }, [user]);

  const markAsRead = async () => {
    if (unreadCount === 0) return;
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await api.put('/notifications/read');
    } catch (err) {
      console.error('Failed to mark as read', err);
    }
  };

  return (
    <SocketContext.Provider value={{ socket, notifications, unreadCount, markAsRead }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
