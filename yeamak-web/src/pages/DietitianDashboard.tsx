import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, Calendar, FileText, TrendingUp, ClipboardList } from 'lucide-react';
import { NotificationDropdown } from '../components/NotificationDropdown';
import { dietitianService } from '../services/dietitianService';
import { ThemeToggle } from '../components/ThemeToggle';
import { dietPlanService } from '../services/dietPlanService';
import type { Client, DietPlan } from '../types/index.ts';

export const DietitianDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [activePlans, setActivePlans] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        const dietitianData = await dietitianService.getByUserId(user.id);

        // Fetch clients
        try {
          const clientsData = await dietitianService.getClients(dietitianData.id);
          setClients(clientsData);

          // Count active plans
          let planCount = 0;
          for (const client of clientsData) {
            try {
              const plans = await dietPlanService.getByClientId(client.id);
              const active = plans.filter(p => p.isActive);
              planCount += active.length;
            } catch (error) {
              console.error(`Error fetching plans for client ${client.id}:`, error);
            }
          }
          setActivePlans(planCount);
        } catch (error) {
          console.error('Error fetching clients:', error);
        }
      } catch (error) {
        console.error('Error fetching dietitian data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-lg text-gray-600 dark:text-gray-400">Yükleniyor...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Yeamak - Diyetisyen Paneli
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-gray-700 dark:text-gray-300">
                Hoş geldin, <strong>Dyt. {user?.firstName} {user?.lastName}</strong>
              </span>
              <ThemeToggle />
              <NotificationDropdown />
              <button onClick={handleLogout} className="btn-secondary flex items-center gap-2">
                <LogOut size={18} />
                Çıkış
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
          {/* Stats Cards */}
          <div className="stat-card bg-gradient-to-br from-primary-50 to-primary-100 border-primary-200">
            <div>
              <p className="text-sm font-medium text-primary-700">Toplam Danışan</p>
              <p className="text-3xl font-bold text-primary-600 mt-1">{clients.length}</p>
              <p className="text-xs text-primary-500 mt-1">aktif takip</p>
            </div>
            <Users className="text-primary-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div>
              <p className="text-sm font-medium text-purple-700">Randevular</p>
              <p className="text-3xl font-bold text-purple-600 mt-1">-</p>
              <p className="text-xs text-purple-500 mt-1">planlanmış</p>
            </div>
            <Calendar className="text-purple-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div>
              <p className="text-sm font-medium text-blue-700">Aktif Planlar</p>
              <p className="text-3xl font-bold text-blue-600 mt-1">{activePlans}</p>
              <p className="text-xs text-blue-500 mt-1">devam eden</p>
            </div>
            <FileText className="text-blue-600" size={40} />
          </div>

          <div className="stat-card bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div>
              <p className="text-sm font-medium text-green-700">Son 30 Gün</p>
              <p className="text-3xl font-bold text-green-600 mt-1">{clients.length}</p>
              <p className="text-xs text-green-500 mt-1">toplam danışan</p>
            </div>
            <TrendingUp className="text-green-600" size={40} />
          </div>
        </div>

        {/* Quick Actions */}
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Hızlı Erişim</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div
            onClick={() => navigate('/dietitian/clients')}
            className="action-card bg-gradient-to-br from-primary-50 to-primary-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-primary-700 mb-2">Danışanlarım</h3>
                <p className="text-primary-600 text-sm">Tüm danışanlarınızı görüntüleyin ve yönetin</p>
              </div>
              <Users className="text-primary-600" size={32} />
            </div>
          </div>

          <div
            onClick={() => navigate('/dietitian/create-diet-plan')}
            className="action-card bg-gradient-to-br from-blue-50 to-blue-100"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-blue-700 mb-2">Diyet Planı Oluştur</h3>
                <p className="text-blue-600 text-sm">Danışanlarınız için özel plan hazırlayın</p>
              </div>
              <ClipboardList className="text-blue-600" size={32} />
            </div>
          </div>

          <div
            onClick={() => navigate("/dietitian/appointments")}
            className="action-card bg-gradient-to-br from-purple-50 to-purple-100">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-purple-700 mb-2">Randevular</h3>
                <p className="text-purple-600 text-sm">Randevularınızı görüntüleyin ve planlayın</p>
              </div>
              <Calendar className="text-purple-600" size={32} />
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="text-primary-600" size={24} />
              Yaklaşan Randevular
            </h2>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <p className="font-semibold text-gray-800 dark:text-white">Bugün 14:00 - Ahmet Yılmaz</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">İlk Görüşme</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <p className="font-semibold text-gray-800 dark:text-white">Bugün 15:30 - Ayşe Demir</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Kontrol</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <p className="font-semibold text-gray-800 dark:text-white">Yarın 10:00 - Mehmet Kaya</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Plan Değerlendirme</p>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white dark:text-white mb-4 flex items-center gap-2">
              <TrendingUp className="text-green-600" size={24} />
              Son Aktiviteler
            </h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-green-600 mt-2"></div>
                <div>
                  <p className="text-sm text-gray-800 dark:text-gray-100"><strong>Ahmet Yılmaz</strong> için yeni diyet planı oluşturuldu</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">2 saat önce</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-600 mt-2"></div>
                <div>
                  <p className="text-sm text-gray-800 dark:text-gray-100"><strong>Ayşe Demir</strong> öğün kaydı ekledi</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">5 saat önce</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-600 mt-2"></div>
                <div>
                  <p className="text-sm text-gray-800 dark:text-gray-100">Yeni randevu talebi: <strong>Mehmet Kaya</strong></p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">1 gün önce</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
