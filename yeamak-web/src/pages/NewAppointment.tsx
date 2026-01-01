import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { appointmentService } from '../services/appointmentService';
import { clientService } from '../services/clientService';
import { ArrowLeft, Calendar, Clock, MessageSquare } from 'lucide-react';

export const NewAppointment: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [clientId, setClientId] = useState<number | null>(null);
  const [dietitianId, setDietitianId] = useState<number | null>(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [duration, setDuration] = useState('30');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchClientData = async () => {
      if (!user) return;
      try {
        const clientData = await clientService.getByUserId(user.id);
        setClientId(clientData.id);
        setDietitianId(clientData.dietitianId || null);
      } catch (error) {
        console.error('Error fetching client data:', error);
      }
    };

    fetchClientData();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!clientId || !dietitianId) {
      setError('Diyetisyen bilgisi bulunamadı.');
      return;
    }

    setLoading(true);

    try {
      // Convert duration from minutes to TimeSpan format (HH:mm:ss)
      const hours = Math.floor(parseInt(duration) / 60);
      const minutes = parseInt(duration) % 60;
      const durationFormat = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;

      await appointmentService.create({
        dietitianId,
        clientId,
        appointmentDate: new Date(appointmentDate).toISOString(),
        duration: durationFormat,
        notes: notes || undefined,
      });

      navigate('/client/appointments');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Randevu oluşturulamadı.');
    } finally {
      setLoading(false);
    }
  };

  // Get minimum date (today)
  const today = new Date().toISOString().slice(0, 16);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button onClick={() => navigate('/client/appointments')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft size={20} />
            Geri Dön
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card animate-scale-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-4">
              <Calendar className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Yeni Randevu</h1>
            <p className="text-gray-600">Diyetisyeninizle görüşme için randevu oluşturun</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="inline mr-2" size={18} />
                Tarih ve Saat
              </label>
              <input
                type="datetime-local"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                min={today}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Clock className="inline mr-2" size={18} />
                Süre (dakika)
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="input-field"
                required
              >
                <option value="30">30 dakika</option>
                <option value="45">45 dakika</option>
                <option value="60">60 dakika</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <MessageSquare className="inline mr-2" size={18} />
                Notlar (Opsiyonel)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field min-h-[120px]"
                placeholder="Görüşmek istediğiniz konular, sorularınız vb."
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Oluşturuluyor...' : 'Randevu Oluştur'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};
