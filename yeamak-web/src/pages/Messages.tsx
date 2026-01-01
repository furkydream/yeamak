import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, Send, MessageCircle } from 'lucide-react';
import * as signalR from '@microsoft/signalr';

interface Message {
  id: number;
  sender: string;
  senderRole: 'Client' | 'Dietitian';
  content: string;
  timestamp: string;
}

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock data - gerçekte SignalR ile real-time olacak
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'Dyt. Ayşe Demir',
      senderRole: 'Dietitian',
      content: 'Merhaba! Bugünkü öğün kayıtlarınızı inceledim, harika ilerliyorsunuz!',
      timestamp: '2025-12-29T10:30:00Z',
    },
    {
      id: 2,
      sender: user?.firstName || 'Ben',
      senderRole: 'Client',
      content: 'Teşekkür ederim! Planınızı takip etmek çok kolay oldu.',
      timestamp: '2025-12-29T10:35:00Z',
    },
    {
      id: 3,
      sender: 'Dyt. Ayşe Demir',
      senderRole: 'Dietitian',
      content: 'Yarın için protein alımınızı biraz artırmanızı öneririm. Akşam yemeğine tavuk ekleyebilirsiniz.',
      timestamp: '2025-12-29T10:40:00Z',
    },
  ]);

  const [newMessage, setNewMessage] = useState('');

  // SignalR connection setup
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token || !user) return;

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5219/chatHub', {
        accessTokenFactory: () => token
      })
      .withAutomaticReconnect()
      .build();

    setConnection(newConnection);
  }, [user]);

  useEffect(() => {
    if (connection) {
      setConnectionStatus('connecting');

      connection.start()
        .then(() => {
          console.log('SignalR Connected!');
          setConnectionStatus('connected');

          // Listen for incoming messages
          connection.on('ReceiveMessage', (sender: string, message: string, timestamp: string) => {
            const newMsg: Message = {
              id: Date.now(),
              sender,
              senderRole: sender === user?.firstName ? 'Client' : 'Dietitian',
              content: message,
              timestamp
            };
            setMessages(prev => [...prev, newMsg]);
          });
        })
        .catch(err => {
          console.error('SignalR Connection Error:', err);
          setConnectionStatus('disconnected');
        });

      return () => {
        connection.stop();
      };
    }
  }, [connection, user]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !connection) return;

    try {
      // Send via SignalR
      await connection.invoke('SendMessage', user?.firstName || 'Anonim', newMessage);

      // Also add to local state (will be replaced by ReceiveMessage event)
      const message: Message = {
        id: Date.now(),
      sender: user?.firstName || 'Ben',
      senderRole: user?.role || 'Client',
      content: newMessage,
      timestamp: new Date().toISOString(),
    };

      setMessages([...messages, message]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const backUrl = user?.role === 'Client' ? '/client/dashboard' : '/dietitian/dashboard';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between w-full">
            <button onClick={() => navigate(backUrl)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500' :
                connectionStatus === 'connecting' ? 'bg-yellow-500 animate-pulse' :
                'bg-red-500'
              }`}></span>
              <span className="text-sm text-gray-600">
                {connectionStatus === 'connected' ? 'Bağlandı' :
                 connectionStatus === 'connecting' ? 'Bağlanıyor...' :
                 'Bağlantı Kesildi'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                <MessageCircle size={20} />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">
                  {user?.role === 'Client' ? 'Diyetisyenimle Mesajlaş' : 'Danışan Mesajları'}
                </h1>
                <p className="text-sm text-gray-500">Online</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col">
        <div className="card flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {messages.map((message) => {
              const isMe = message.senderRole === user?.role;

              return (
                <div
                  key={message.id}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-md px-4 py-3 rounded-2xl ${
                      isMe
                        ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {!isMe && (
                      <p className="text-xs font-semibold mb-1 text-primary-600">
                        {message.sender}
                      </p>
                    )}
                    <p className="text-sm">{message.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isMe ? 'text-primary-100' : 'text-gray-500'
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSendMessage} className="flex gap-2 border-t pt-4">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Mesajınızı yazın..."
              className="input-field flex-1"
            />
            <button
              type="submit"
              className="btn-primary px-6 flex items-center gap-2"
              disabled={!newMessage.trim()}
            >
              <Send size={20} />
              Gönder
            </button>
          </form>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg text-center">
            <p className="text-xs text-blue-800">
              💡 <strong>Not:</strong> Real-time mesajlaşma özelliği yakında eklenecek (SignalR entegrasyonu)
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
