import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiFetch } from './api/client.js';
import AuthScreen from './components/AuthScreen.jsx';
import BudgetHeader from './components/BudgetHeader.jsx';
import DailyReport from './components/DailyReport.jsx';
import MonthlyCalendar from './components/MonthlyCalendar.jsx';
import PiggyCard from './components/PiggyCard.jsx';
import WeeklyStreak from './components/WeeklyStreak.jsx';
import ExpenseModal from './components/modals/ExpenseModal.jsx';
import HistoryModal from './components/modals/HistoryModal.jsx';
import PiggyModal from './components/modals/PiggyModal.jsx';
import ProfileModal from './components/modals/ProfileModal.jsx';
import { monthLocalIso, todayLocalIso } from './utils/format.js';

export default function App() {
  const [profile, setProfile] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(() => todayLocalIso());
  const [month, setMonth] = useState(() => monthLocalIso());

  const [calendarData, setCalendarData] = useState(null);
  const [dailyData, setDailyData] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [piggyData, setPiggyData] = useState(null);
  const [dashboardError, setDashboardError] = useState('');
  const [refreshTick, setRefreshTick] = useState(0);

  const [activeModal, setActiveModal] = useState(null); // 'expense' | 'history' | 'piggy' | 'profile' | null
  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch('/api/profile')
      .then((data) => {
        if (!cancelled) setProfile(data);
      })
      .catch(() => {
        if (!cancelled) setProfile(null);
      })
      .finally(() => {
        if (!cancelled) setAuthLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const userId = profile?.user_id;

  useEffect(() => {
    if (!userId) return undefined;
    let cancelled = false;
    setDashboardError('');

    Promise.all([
      apiFetch(`/api/transactions/calendar?month=${encodeURIComponent(month)}`),
      apiFetch(`/api/transactions?date=${encodeURIComponent(selectedDate)}`),
      apiFetch(`/api/streaks/weekly?date=${encodeURIComponent(selectedDate)}`),
      apiFetch('/api/piggy'),
    ])
      .then(([calendar, daily, weekly, piggy]) => {
        if (cancelled) return;
        setCalendarData(calendar);
        setDailyData(daily);
        setWeeklyData(weekly);
        setPiggyData(piggy);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err?.status === 401) {
          setProfile(null);
          return;
        }
        setDashboardError(err?.message || 'Không thể tải dữ liệu chi tiêu');
      });

    return () => {
      cancelled = true;
    };
  }, [userId, month, selectedDate, refreshTick]);

  const activeDaysMap = useMemo(() => {
    const map = {};
    const days = Array.isArray(calendarData?.days) ? calendarData.days : [];
    for (const day of days) {
      if (day?.date) {
        map[day.date] = day;
      }
    }
    return map;
  }, [calendarData]);

  const handleSelectDate = useCallback((dateStr) => {
    setSelectedDate(dateStr);
    if (typeof dateStr === 'string' && dateStr.length >= 7) {
      const nextMonth = dateStr.slice(0, 7);
      setMonth((prev) => (prev === nextMonth ? prev : nextMonth));
    }
  }, []);

  const handleOpenAddExpense = useCallback(() => {
    setEditingExpense(null);
    setActiveModal('expense');
  }, []);

  const handleOpenEditExpense = useCallback((item) => {
    setEditingExpense(item);
    setActiveModal('expense');
  }, []);

  const handleExpenseSaved = useCallback((savedTx) => {
    if (savedTx?.tx_date) {
      setSelectedDate(savedTx.tx_date);
      setMonth(savedTx.tx_date.slice(0, 7));
    }
    setRefreshTick((prev) => prev + 1);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session state even if server session already expired
    }
    setProfile(null);
    setCalendarData(null);
    setDailyData(null);
    setWeeklyData(null);
    setPiggyData(null);
    setActiveModal(null);
    setEditingExpense(null);
  }, []);

  if (authLoading) {
    return (
      <main className="auth-page">
        <div className="card">Đang tải...</div>
      </main>
    );
  }

  if (!profile) {
    return (
      <AuthScreen
        onSuccess={(data) => {
          const nextProfile = data?.profile
            ? { ...data.profile, email: data.user?.email || data.profile.email }
            : null;
          setSelectedDate(todayLocalIso());
          setMonth(monthLocalIso());
          setActiveModal(null);
          setEditingExpense(null);
          setProfile(nextProfile);
        }}
      />
    );
  }

  return (
    <main className="app-shell">
      <BudgetHeader
        profile={profile}
        monthlyTotal={calendarData?.totalAmount ?? 0}
        onAddExpense={handleOpenAddExpense}
        onOpenPiggy={() => setActiveModal('piggy')}
        onOpenProfile={() => setActiveModal('profile')}
        onLogout={handleLogout}
      />

      {dashboardError ? (
        <div className="form-error" role="alert">
          {dashboardError}
        </div>
      ) : null}

      <div className="dashboard-top">
        <MonthlyCalendar
          month={month}
          selectedDate={selectedDate}
          activeDaysMap={activeDaysMap}
          onMonthChange={setMonth}
          onSelectDate={handleSelectDate}
        />

        <DailyReport
          date={selectedDate}
          totalAmount={dailyData?.totalAmount ?? 0}
          items={dailyData?.items ?? []}
          onEditItem={handleOpenEditExpense}
          onOpenHistories={() => setActiveModal('history')}
          onAddExpense={handleOpenAddExpense}
        />
      </div>

      <div className="dashboard-bottom">
        <WeeklyStreak weekData={weeklyData} />
        <PiggyCard
          piggy={piggyData}
          onOpenPiggy={() => setActiveModal('piggy')}
        />
      </div>

      <ExpenseModal
        isOpen={activeModal === 'expense'}
        initialItem={editingExpense}
        defaultDate={selectedDate}
        onClose={() => {
          setActiveModal(null);
          setEditingExpense(null);
        }}
        onSaved={handleExpenseSaved}
      />

      <HistoryModal
        isOpen={activeModal === 'history'}
        date={selectedDate}
        onClose={() => setActiveModal(null)}
      />

      <PiggyModal
        isOpen={activeModal === 'piggy'}
        piggy={piggyData}
        onClose={() => setActiveModal(null)}
        onUpdated={(updated) => setPiggyData(updated)}
      />

      <ProfileModal
        isOpen={activeModal === 'profile'}
        profile={profile}
        onClose={() => setActiveModal(null)}
        onSaved={(updated) => setProfile(updated)}
      />
    </main>
  );
}
