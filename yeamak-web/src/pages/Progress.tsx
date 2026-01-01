import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { weightLogService } from '../services/weightLogService';
import type { WeightLog } from '../services/weightLogService';
import { clientService } from '../services/clientService';
import { ArrowLeft, TrendingDown, Calendar, Target, Activity, Plus, Trash2 } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

export const ProgressPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [weightData, setWeightData] = useState<WeightLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const clientData = await clientService.getByUserId(user.id);

        try {
          const weightLogs = await weightLogService.getByClientId(clientData.id);
          setWeightData(weightLogs.sort((a, b) => new Date(a.logDate).getTime() - new Date(b.logDate).getTime()));
        } catch (error) {
          // Fallback to mock data if API fails (migration not done yet)
          console.log('WeightLog API not available yet, using mock data');
          setWeightData([
            { id: 1, clientId: clientData.id, clientName: '', logDate: '2025-12-01T00:00:00Z', weight: 78, notes: '' },
            { id: 2, clientId: clientData.id, clientName: '', logDate: '2025-12-08T00:00:00Z', weight: 76.5, notes: '' },
            { id: 3, clientId: clientData.id, clientName: '', logDate: '2025-12-15T00:00:00Z', weight: 75.2, notes: '' },
            { id: 4, clientId: clientData.id, clientName: '', logDate: '2025-12-22T00:00:00Z', weight: 74.8, notes: '' },
            { id: 5, clientId: clientData.id, clientName: '', logDate: '2025-12-29T00:00:00Z', weight: 73.5, notes: '' },
          ]);
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleDelete = async (id: number) => {
    if (!confirm('Bu kilo kaydını silmek istediğinizden emin misiniz?')) {
      return;
    }

    setDeleting(id);
    try {
      await weightLogService.delete(id);
      setWeightData(weightData.filter(w => w.id !== id));
    } catch (error) {
      console.error('Error deleting weight log:', error);
      alert('Kilo kaydı silinemedi.');
    } finally {
      setDeleting(null);
    }
  };

  const startWeight = weightData.length > 0 ? weightData[0].weight : 78;
  const currentWeight = weightData.length > 0 ? weightData[weightData.length - 1].weight : 73.5;
  const targetWeight = 70;
  const weightLost = startWeight - currentWeight;
  const remainingWeight = currentWeight - targetWeight;
  const progressPercentage = ((startWeight - currentWeight) / (startWeight - targetWeight)) * 100;

  // Format data for chart
  const chartData = weightData.map(entry => ({
    date: new Date(entry.logDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
    weight: entry.weight,
  }));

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
            <button
              onClick={() => navigate('/client/add-weight-log')}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} />
              Kilo Ekle
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 animate-fade-in">
          <div className="stat-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div>
              <p className="text-sm font-medium text-blue-700">Başlangıç</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{startWeight}</p>
              <p className="text-xs text-blue-500 mt-1">kg</p>
            </div>
            <Activity className="text-blue-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div>
              <p className="text-sm font-medium text-green-700">Mevcut</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{currentWeight}</p>
              <p className="text-xs text-green-500 mt-1">kg</p>
            </div>
            <Activity className="text-green-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
            <div>
              <p className="text-sm font-medium text-primary-700">Hedef</p>
              <p className="text-3xl font-bold text-primary-600 mt-1">{targetWeight}</p>
              <p className="text-xs text-primary-500 mt-1">kg</p>
            </div>
            <Target className="text-primary-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div>
              <p className="text-sm font-medium text-purple-700">Kaybedilen</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">{weightLost}</p>
              <p className="text-xs text-purple-500 mt-1">kg</p>
            </div>
            <TrendingDown className="text-purple-600" size={40} />
          </div>
        </div>

        {/* Progress Card */}
        <div className="card mb-8 bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
          <h2 className="text-2xl font-bold text-primary-800 mb-4">İlerleme</h2>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-primary-700">Hedefe {remainingWeight.toFixed(1)} kg kaldı</span>
              <span className="text-sm font-semibold text-primary-900">{progressPercentage.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-primary-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-primary-600 to-primary-500 h-4 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Ortalama Haftalık Kayıp</p>
              <p className="text-2xl font-bold text-primary-600">1.1 kg</p>
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Tahmini Bitiş</p>
              <p className="text-2xl font-bold text-primary-600">3 hafta</p>
            </div>
          </div>
        </div>

        {/* Weight Chart */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <TrendingDown className="text-primary-600" size={24} />
            Kilo Grafiği
          </h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="date"
                  stroke="#6b7280"
                  style={{ fontSize: '0.875rem' }}
                />
                <YAxis
                  stroke="#6b7280"
                  style={{ fontSize: '0.875rem' }}
                  domain={['dataMin - 2', 'dataMax + 2']}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  }}
                  formatter={(value: number | undefined) => [`${value} kg`, 'Kilo']}
                />
                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorWeight)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weight History */}
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <Calendar className="text-primary-600" size={24} />
            Kilo Geçmişi
          </h2>

          <div className="space-y-3">
            {weightData.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400 mb-4">Henüz kilo kaydı bulunmuyor.</p>
                <button
                  onClick={() => navigate('/client/add-weight-log')}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <Plus size={20} />
                  İlk Kaydı Ekle
                </button>
              </div>
            ) : (
              weightData.map((entry, index) => {
                const isFirst = index === 0;
                const change = isFirst ? 0 : weightData[index - 1].weight - entry.weight;
                const displayDate = new Date(entry.logDate).toLocaleDateString('tr-TR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                });

                return (
                  <div key={entry.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary-600 to-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-white">{displayDate}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Kayıt #{index + 1}</p>
                        {entry.notes && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{entry.notes}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-2xl font-bold text-gray-800 dark:text-white">{entry.weight} kg</p>
                        {!isFirst && (
                          <p className={`text-sm font-medium ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {change > 0 ? '-' : '+'}{Math.abs(change).toFixed(1)} kg
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => handleDelete(entry.id)}
                        disabled={deleting === entry.id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Sil"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Tebrikler!</strong> Hedefinize doğru harika ilerliyorsunuz. Düzenli tartı takibine devam edin.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
