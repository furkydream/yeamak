import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { weightLogService } from '../services/weightLogService';
import { clientService } from '../services/clientService';
import { ArrowLeft, Scale, Calendar, FileText, Save } from 'lucide-react';

export const AddWeightLog: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [weight, setWeight] = useState('');
  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('Kullanıcı bilgisi bulunamadı.');
      return;
    }

    setLoading(true);

    try {
      // Get client ID first
      const clientData = await clientService.getByUserId(user.id);

      await weightLogService.create({
        clientId: clientData.id,
        weight: parseFloat(weight),
        logDate: new Date(logDate).toISOString(),
        notes: notes || undefined,
      });

      navigate('/client/progress');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kilo kaydı eklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button onClick={() => navigate('/client/progress')} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <ArrowLeft size={20} />
            Geri Dön
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card animate-scale-in">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 rounded-full mb-4">
              <Scale className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Kilo Kaydı Ekle</h1>
            <p className="text-gray-600">Günlük tartı kaydınızı ekleyin</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Scale className="inline mr-2" size={18} />
                Kilo (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field text-2xl font-bold text-center"
                placeholder="75.5"
                min="30"
                max="300"
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 text-center">Kilonuzu kilogram cinsinden girin</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="inline mr-2" size={18} />
                Tarih
              </label>
              <input
                type="date"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                max={today}
                className="input-field"
                required
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Tartı tarihini seçin</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <FileText className="inline mr-2" size={18} />
                Notlar (Opsiyonel)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field min-h-[100px]"
                placeholder="Bugün nasıl hissediyorsunuz? Özel bir durum var mı?"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/client/progress')}
                className="btn-secondary flex-1"
              >
                İptal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Save size={20} />
                {loading ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </form>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">💡 Tartı İpuçları</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Her gün aynı saatte tartılın (tercihen sabah aç karnına)</li>
              <li>• Haftada en az 2-3 kez tartılmanız önerilir</li>
              <li>• Günlük dalgalanmalar normaldir, haftalık ortalamaya bakın</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};
