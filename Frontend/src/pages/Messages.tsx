import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { patientAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Notification } from '../types';

export default function Messages() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (user?.userId) {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      const response = await patientAPI.getNotifications(user!.userId);
      if (response.data.success) {
        setNotifications(response.data.data);
      }
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const markAsRead = async (notificationId: number) => {
    try {
      await patientAPI.markNotificationRead(notificationId);
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      ));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'RESULT_AVAILABLE':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
      case 'APPOINTMENT_REMINDER':
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
        );
    }
  };

  const filteredNotifications = filter === 'unread' 
    ? notifications.filter(n => !n.isRead)
    : notifications;

  return (
    <div className="flex min-h-screen page-bg">
      <Sidebar />
      <div className="flex-1 md:ml-60 pt-16 md:pt-0 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold" style={{ color: '#2E4A5F' }}>Messages & Notifications</h1>
            <p className="mt-1" style={{ color: '#4A6B8A' }}>Stay updated with your lab results and appointments</p>
          </div>

          <div className="flex gap-4 mb-6">
            {(['all', 'unread'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className="px-6 py-2 rounded-lg font-semibold transition-all"
                style={filter === f
                  ? { background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)', color: 'white' }
                  : { background: 'rgba(30,50,75,0.45)', color: '#2E4A5F', border: '1px solid #C8DFF0' }}>
                {f === 'all' ? 'All Messages' : `Unread (${notifications.filter(n => !n.isRead).length})`}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredNotifications.length === 0 ? (
              <div className="rounded-2xl p-12 text-center" style={{ background: 'rgba(30,50,75,0.45)', border: '1px solid #C8DFF0' }}>
                <svg className="w-16 h-16 mx-auto mb-4" style={{ color: '#C8DFF0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-lg" style={{ color: '#7A9BB5' }}>No messages to display</p>
              </div>
            ) : (
              filteredNotifications.map(notification => (
                <div key={notification.id} className="rounded-xl p-6 transition-all hover:shadow-md"
                  style={{ background: 'rgba(30,50,75,0.45)', border: `1px solid ${!notification.isRead ? '#4A6B8A' : '#C8DFF0'}`, borderLeft: !notification.isRead ? '4px solid #4A6B8A' : '1px solid #C8DFF0' }}>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(46,74,95,0.40)', color: '#2E4A5F' }}>
                      {getTypeIcon(notification.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold" style={{ color: '#2E4A5F' }}>{notification.title}</h3>
                        {!notification.isRead && (
                          <span className="px-3 py-1 text-white text-xs font-semibold rounded-full" style={{ background: 'linear-gradient(135deg, #4A6B8A, #2E4A5F)' }}>New</span>
                        )}
                      </div>
                      <p className="mb-3" style={{ color: '#4A6B8A' }}>{notification.message}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: '#7A9BB5' }}>{new Date(notification.createdAt).toLocaleString()}</span>
                        {!notification.isRead && (
                          <button onClick={() => markAsRead(notification.id)} className="text-sm font-semibold hover:underline" style={{ color: '#2E4A5F' }}>
                            Mark as Read
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
