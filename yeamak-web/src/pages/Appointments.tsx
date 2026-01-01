import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { appointmentService } from '../services/appointmentService';
import { clientService } from '../services/clientService';
import type { Appointment } from '../types/index.ts';
import { ArrowLeft, Plus, Calendar, Clock, Video, FileText, Check, X } from 'lucide-react';

export const AppointmentsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const clientData = await clientService.getByUserId(user.id);

        const appointmentData = await appointmentService.getByClientId(clientData.id);
        setAppointments(appointmentData.sort((a, b) =>
          new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
        ));
      } catch (error) {
        console.error('Error fetching appointments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'Cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'NoShow': return 'bg-gray-100 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
      default: return 'bg-gray-100 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Scheduled': return <Calendar size={16} />;
      case 'Completed': return <Check size={16} />;
      case 'Cancelled': return <X size={16} />;
      default: return <Calendar size={16} />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'Scheduled': return 'Planlandı';
      case 'Completed': return 'Tamamlandı';
      case 'Cancelled': return 'İptal Edildi';
      case 'NoShow': return 'Katılmadı';
      default: return status;
    }
  };

  const formatDuration = (duration: string) => {
    // Duration comes in TimeSpan format (HH:mm:ss)
    const parts = duration.split(':');
    if (parts.length >= 2) {
      const hours = parseInt(parts[0]);
      const minutes = parseInt(parts[1]);
      const totalMinutes = hours * 60 + minutes;
      return `${totalMinutes} dakika`;
    }
    return duration;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-lg text-gray-600 dark:text-gray-400">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <button onClick={() => navigate('/client/dashboard')} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:text-white">
              <ArrowLeft size={20} />
              Geri Dön
            </button>
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">Randevularım</h1>
            <button
              onClick={() => navigate('/client/appointments/new')}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Yeni Randevu
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {appointments.length === 0 ? (
          <div className="card text-center py-12">
            <Calendar className="mx-auto text-gray-400 mb-4" size={64} />
            <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Henüz Randevunuz Yok</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Diyetisyeninizle görüşmek için yeni bir randevu oluşturun.</p>
            <button
              onClick={() => navigate('/client/appointments/new')}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={20} />
              Yeni Randevu Oluştur
            </button>
          </div>
        ) : (
          <div className="space-y-4 animate-fade-in">
            {appointments.map((appointment) => {
              const appointmentDate = new Date(appointment.appointmentDate);
              const isUpcoming = appointmentDate > new Date();

              return (
                <div
                  key={appointment.id}
                  className={`card hover:shadow-xl transition-all duration-300 ${
                    isUpcoming ? 'border-l-4 border-primary-600' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`px-3 py-1 rounded-full text-sm font-medium border flex items-center gap-1 ${getStatusColor(appointment.status)}`}>
                          {getStatusIcon(appointment.status)}
                          {getStatusText(appointment.status)}
                        </div>
                        {isUpcoming && appointment.status === 'Scheduled' && (
                          <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                            Yaklaşan
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <Calendar className="text-purple-600" size={20} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Tarih</p>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {appointmentDate.toLocaleDateString('tr-TR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Clock className="text-blue-600" size={20} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Saat</p>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {appointmentDate.toLocaleTimeString('tr-TR', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <Clock className="text-green-600" size={20} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Süre</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{formatDuration(appointment.duration)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-amber-100 rounded-lg">
                            <FileText className="text-amber-600" size={20} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">Diyetisyen</p>
                            <p className="font-semibold text-gray-900 dark:text-white">{appointment.dietitianName}</p>
                          </div>
                        </div>
                      </div>

                      {appointment.notes && (
                        <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Notlar:</p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">{appointment.notes}</p>
                        </div>
                      )}

                      {appointment.meetingLink && (
                        <div className="mt-4">
                          <a
                            href={appointment.meetingLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Video size={20} />
                            Toplantıya Katıl
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
