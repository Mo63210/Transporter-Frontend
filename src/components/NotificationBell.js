// src/components/NotificationBell.js

import React, { useState, useEffect } from 'react';
import { Bell, X, Tag, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const NotificationBell = () => {
  const { user, driver } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user || driver) {
      fetchNotifications();
    }
  }, [user, driver]);

  const fetchNotifications = async () => {
    try {
      // Fetch notifications and active discounts simultaneously
      const [notificationsResponse, discountsResponse] = await Promise.all([
        api.get('/api/notifications'),
        api.get('/api/discounts/active')
      ]);
      
      const userNotifications = notificationsResponse.data.map(n => ({...n, id: n._id}));
      
      const discountNotifications = discountsResponse.data.map(d => ({
        id: d.id, // Use the discount ID as the key
        type: 'discount',
        message: d.description,
        data: { code: d.code },
        created_at: new Date().toISOString(),
        read: false
      }));

      // Combine and sort all items by date
      const allItems = [...userNotifications, ...discountNotifications].sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );

      setNotifications(allItems);
      setUnreadCount(allItems.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    // Only make an API call for real notifications, not discounts
    const notificationToMark = notifications.find(n => n.id === notificationId);
    if (notificationToMark && notificationToMark.type !== 'discount' && !notificationToMark.read) {
      try {
        await api.put(`/api/notifications/${notificationId}/read`);
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }

    // Mark as read on the frontend regardless
    if (!notificationToMark.read) {
        setNotifications(prev => 
          prev.map(n => 
            n.id === notificationId ? { ...n, read: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };
  
  const getNotificationIcon = (type) => {
    switch (type) {
      case 'discount': return <Tag className="w-5 h-5 text-purple-600" />;
      case 'booking_confirmed': return <CheckCircle className="w-5 h-5 text-green-600" />;
      // Add other cases as needed
      default: return '📢';
    }
  };

  const getNotificationText = (notification) => {
    if (notification.type === 'discount') {
        return `${notification.message} Use code: ${notification.data.code}`;
    }
    // Add other cases as needed
    return notification.message;
  };
  
  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-primary-600 dark:hover:text-primary-400"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 z-50">
          <div className="p-4 border-b dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Notifications</h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                    !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3 rtl:space-x-reverse">
                    <span className="text-xl mt-1">{getNotificationIcon(notification.type)}</span>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 dark:text-gray-200">
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {new Date(notification.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-gray-500">
                No notifications
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;