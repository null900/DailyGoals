import { useState } from "react";
import { Modal, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { AchievementToast } from "../components/AchievementToast";
import { CategoryFilters } from "../components/CategoryFilters";
import { CounterView } from "../components/CounterView";
import { ErrorBanner } from "../components/ErrorBanner";
import { FloatingDock } from "../components/FloatingDock";
import { FocusTimerView } from "../components/FocusTimerView";
import { HabitCard } from "../components/HabitCard";
import { HeaderStats } from "../components/HeaderStats";
import { LoadingState } from "../components/LoadingState";
import { DataManagementModal } from "../components/modals/DataManagementModal";
import { HabitModal } from "../components/modals/HabitModal";
import { JournalPromptModal } from "../components/modals/JournalPromptModal";
import { LevelUpModal } from "../components/modals/LevelUpModal";
import { NotificationSettings } from "../components/NotificationSettings";
import { ProgressRing } from "../components/ProgressRing";
import { RestDayBanner } from "../components/RestDayBanner";
import { UiIcon } from "../components/UiIcon";
import { XpToast } from "../components/XpToast";
import { ThemeProvider } from "../contexts/ThemeContext";
import { useHabitsManager } from "../hooks/useHabitsManager";
import { useStyles, useTheme } from "../hooks/useStyles";
import { HabitDetailScreen } from "../screens/HabitDetailScreen";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import { Onboarding } from "../screens/Onboarding";
import { SettingsScreen } from "../screens/SettingsScreen";
import { todayKey, xpForLevel } from "../services/dateUtils";
import { Habit } from "../types";
import { AgendaView } from "../views/AgendaView";
import { StatsView } from "../views/StatsView";

export default function HomeScreen() {
  const [habitsLayout, setHabitsLayout] = useState<"list" | "agenda">("list");
  const manager = useHabitsManager();

  if (!manager.isLoaded) {
    return (
      <ThemeProvider preference={manager.user.themePreference}>
        <LoadingState />
      </ThemeProvider>
    );
  }

  if (!manager.user.onboardingDone) {
    return (
      <ThemeProvider preference={manager.user.themePreference}>
        <Onboarding onFinish={manager.handleFinishOnboarding} />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider preference={manager.user.themePreference}>
      <HomeContent
        habitsLayout={habitsLayout}
        setHabitsLayout={setHabitsLayout}
        {...manager}
      />
    </ThemeProvider>
  );
}

// ═══════════════════════════════════════════════════════
// CONTENIDO
// ═══════════════════════════════════════════════════════
function HomeContent(props: any) {
  const {
    habitsLayout,
    setHabitsLayout,
    user,
    habits,
    todayHabits,
    currentView,
    setCurrentView,
    selectedCategory,
    setSelectedCategory,
    modalVisible,
    setModalVisible,
    editingHabit,
    setEditingHabit,
    levelUpVisible,
    setLevelUpVisible,
    levelUpReward,
    handleApplyLevelUpReward,
    focusHabit,
    setFocusHabit,
    counterHabitId,
    setCounterHabitId,
    settingsVisible,
    setSettingsVisible,
    notificationSettingsVisible,
    setNotificationSettingsVisible,
    dataModalVisible,
    setDataModalVisible,
    detailHabitId,
    setDetailHabitId,
    journalPromptHabitId,
    xpToast,
    newAchievement,
    setNewAchievement,
    errorMessage,
    setErrorMessage,
    filteredHabits,
    completedCount,
    isTodayRestDay,
    stats,
    notifications,
    unreadCount,
    toggleHabit,
    handleIncrement,
    handleDecrement,
    handleCounterComplete,
    handleDeleteHabit,
    handleCreateHabit,
    handleUpdateHabit,
    handleCompleteFocus,
    handleSaveTimerProgress,
    handleSaveJournalEntry,
    handleSkipJournalPrompt,
    markNotificationRead,
    markAllNotificationsRead,
    clearReadNotifications,
    moveHabit,
    handleUseRestDay,
    handleNotificationChange,
    handleImport,
    handleUpdateName,
    handleUpdateTheme,
    handleCreateCategory,
    handleDeleteCategory,
    handleResetProgress,
  } = props;

  const s = useStyles();
  const { colors } = useTheme();
  const today = todayKey();

  // Estado local para la bandeja de notificaciones.
  const [notificationsVisible, setNotificationsVisible] = useState(false);

  const percentage =
    todayHabits.length > 0
      ? Math.round((completedCount / todayHabits.length) * 100)
      : 0;

  const isPerfectDay =
    todayHabits.length > 0 &&
    todayHabits.every((h: Habit) => h.completed) &&
    user.lastBonusDate === today;

  const showRestDayBanner =
    user.restDayAvailable &&
    !isTodayRestDay &&
    completedCount === 0 &&
    new Date().getHours() >= 12;

  const restDayCooldown = (() => {
    if (user.restDayAvailable || !user.lastRestDayDate) return undefined;
    const last = new Date(user.lastRestDayDate + "T00:00:00");
    const diff = Math.floor(
      (Date.now() - last.getTime()) / (1000 * 60 * 60 * 24),
    );
    return Math.max(0, 7 - diff);
  })();

  const counterHabit = counterHabitId
    ? habits.find((h: Habit) => h.id === counterHabitId)
    : null;

  const journalPromptHabit = journalPromptHabitId
    ? habits.find((h: Habit) => h.id === journalPromptHabitId)
    : null;

  // Navegación desde una notificación.
  const handleNavigateFromNotification = (route: string) => {
    if (route === "achievements") {
      setCurrentView("stats");
    } else if (route === "settings") {
      setSettingsVisible(true);
    } else if (route.startsWith("habit:")) {
      const id = route.slice("habit:".length);
      setDetailHabitId(id);
    }
  };

  return (
    <View style={s.screen}>
      <HeaderStats
        userName={user.userName}
        level={user.level}
        xp={user.xp}
        nextLevelXp={xpForLevel(user.level)}
        streak={user.streak}
        completedToday={completedCount}
        totalToday={todayHabits.length}
        unreadNotifications={unreadCount}
        onOpenNotifications={() => setNotificationsVisible(true)}
        onOpenSettings={() => setSettingsVisible(true)}
      />

      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {currentView === "habits" ? (
          <>
            {/* HERO */}
            <View
              style={{
                borderRadius: 24,
                padding: 18,
                marginBottom: 16,
                backgroundColor: colors.gradientStart,
                borderWidth: 1.5,
                borderColor: colors.bentoBorder,
                shadowColor: colors.primary,
                shadowOpacity: 0.15,
                shadowRadius: 20,
                shadowOffset: { width: 0, height: 8 },
                elevation: 4,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1, paddingRight: 12 }}>
                  {isPerfectDay && (
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                        backgroundColor: colors.successLight,
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 999,
                        alignSelf: "flex-start",
                        marginBottom: 8,
                      }}
                    >
                      <UiIcon
                        name="perfectDay"
                        size={11}
                        color={colors.success}
                      />
                      <Text
                        style={{
                          fontSize: 10,
                          fontWeight: "900",
                          color: colors.success,
                          letterSpacing: 0.3,
                        }}
                      >
                        ¡DÍA PERFECTO!
                      </Text>
                    </View>
                  )}
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "900",
                      color: colors.textPrimary,
                      lineHeight: 24,
                    }}
                  >
                    Resumen del Día
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: colors.textSecondary,
                      marginTop: 4,
                      lineHeight: 17,
                    }}
                  >
                    {completedCount === todayHabits.length &&
                    todayHabits.length > 0
                      ? "¡Has completado todos tus objetivos!"
                      : `Has completado el ${percentage}% de tus objetivos de hoy.`}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      marginTop: 10,
                    }}
                  >
                    <UiIcon
                      name="minVersion"
                      size={14}
                      color={colors.warning}
                    />
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "800",
                        color: colors.primary,
                      }}
                    >
                      +50 XP bonus al 100%
                    </Text>
                  </View>
                </View>

                <ProgressRing
                  percentage={percentage}
                  size={96}
                  strokeWidth={8}
                  sublabel={`${completedCount} / ${todayHabits.length}`}
                />
              </View>
            </View>

            {/* SELECTOR TARJETAS / AGENDA */}
            <View
              style={{
                flexDirection: "row",
                backgroundColor: colors.surface,
                borderRadius: 14,
                padding: 4,
                marginBottom: 14,
                borderWidth: 1.5,
                borderColor: colors.border,
              }}
            >
              <TouchableOpacity
                onPress={() => setHabitsLayout("list")}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor:
                    habitsLayout === "list" ? colors.primary : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color:
                      habitsLayout === "list"
                        ? colors.onPrimary
                        : colors.textSecondary,
                  }}
                >
                  Objetivos
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setHabitsLayout("agenda")}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 10,
                  alignItems: "center",
                  backgroundColor:
                    habitsLayout === "agenda" ? colors.primary : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: "800",
                    color:
                      habitsLayout === "agenda"
                        ? colors.onPrimary
                        : colors.textSecondary,
                  }}
                >
                  Agenda del Día
                </Text>
              </TouchableOpacity>
            </View>

            {habitsLayout === "agenda" ? (
              <AgendaView
                habits={todayHabits}
                onToggle={toggleHabit}
                onOpenDetail={(id: string) => setDetailHabitId(id)}
                onUpdateHabit={handleUpdateHabit}
              />
            ) : (
              <>
                <CategoryFilters
                  categories={["Todos", ...user.customCategories]}
                  selected={selectedCategory}
                  onSelect={setSelectedCategory}
                  onDeleteCategory={handleDeleteCategory}
                />

                {filteredHabits.length === 0 ? (
                  <View style={s.emptyState}>
                    <UiIcon
                      name="perfectDay"
                      size={40}
                      color={colors.textSecondary}
                    />
                    <Text style={s.emptyTitle}>Sin hábitos aquí</Text>
                    <Text style={s.emptyText}>
                      Pulsa el botón + para crear tu primer objetivo.
                    </Text>
                  </View>
                ) : (
                  <View style={{ gap: 12 }}>
                    <HabitCard
                      habit={filteredHabits[0]}
                      variant="featured"
                      canToggle={true}
                      onToggle={() => toggleHabit(filteredHabits[0].id)}
                      onIncrement={() => handleIncrement(filteredHabits[0].id)}
                      onOpenCounter={() =>
                        setCounterHabitId(filteredHabits[0].id)
                      }
                      onEdit={() => {
                        setEditingHabit(filteredHabits[0]);
                        setModalVisible(true);
                      }}
                      onDelete={() => handleDeleteHabit(filteredHabits[0].id)}
                      onOpenDetail={() =>
                        setDetailHabitId(filteredHabits[0].id)
                      }
                      onMoveUp={() => moveHabit(filteredHabits[0].id, "up")}
                      onMoveDown={() => moveHabit(filteredHabits[0].id, "down")}
                      isFirst
                      isLast={filteredHabits.length === 1}
                    />

                    {filteredHabits.length > 1 && (
                      <View
                        style={{
                          flexDirection: "row",
                          flexWrap: "wrap",
                          gap: 12,
                        }}
                      >
                        {filteredHabits
                          .slice(1)
                          .map((item: Habit, index: number) => (
                            <View key={item.id} style={{ width: "48%" }}>
                              <HabitCard
                                habit={item}
                                variant="compact"
                                canToggle={true}
                                onToggle={() => toggleHabit(item.id)}
                                onIncrement={() => handleIncrement(item.id)}
                                onOpenCounter={() => setCounterHabitId(item.id)}
                                onEdit={() => {
                                  setEditingHabit(item);
                                  setModalVisible(true);
                                }}
                                onDelete={() => handleDeleteHabit(item.id)}
                                onOpenDetail={() => setDetailHabitId(item.id)}
                                onMoveUp={() => moveHabit(item.id, "up")}
                                onMoveDown={() => moveHabit(item.id, "down")}
                                isLast={index === filteredHabits.length - 2}
                              />
                            </View>
                          ))}
                      </View>
                    )}
                  </View>
                )}
              </>
            )}
            {showRestDayBanner && (
              <View style={{ marginTop: 12 }}>
                <RestDayBanner
                  canUse
                  isRestDay={isTodayRestDay}
                  onUse={handleUseRestDay}
                />
              </View>
            )}

            {!user.restDayAvailable &&
              !isTodayRestDay &&
              restDayCooldown !== undefined &&
              restDayCooldown <= 7 && (
                <View style={{ marginTop: 12 }}>
                  <RestDayBanner
                    canUse={false}
                    isRestDay={false}
                    onUse={() => {}}
                    nextAvailableInDays={restDayCooldown}
                  />
                </View>
              )}
          </>
        ) : (
          <StatsView
            completedToday={completedCount}
            totalXp={user.totalXp}
            streak={user.streak}
            bestStreak={user.bestStreak}
            totalHabits={habits.length}
            history={user.history}
            achievements={user.achievements}
            stats={stats}
            habits={habits}
            todayHabits={todayHabits}
            restDayAvailable={user.restDayAvailable}
            lastRestDayDate={user.lastRestDayDate}
            onOpenNotifications={() => setNotificationsVisible(true)}
            onOpenData={() => setDataModalVisible(true)}
            onPressHabit={(id) => setDetailHabitId(id)}
          />
        )}
      </ScrollView>

      <FloatingDock
        active={currentView}
        onSelect={setCurrentView}
        onAdd={() => {
          setEditingHabit(null);
          setModalVisible(true);
        }}
      />

      {detailHabitId &&
        (() => {
          const habit = habits.find((h: Habit) => h.id === detailHabitId);
          if (!habit) return null;
          return (
            <Modal
              visible
              animationType="slide"
              presentationStyle="fullScreen"
              onRequestClose={() => setDetailHabitId(null)}
            >
              <HabitDetailScreen
                habit={habit}
                onClose={() => setDetailHabitId(null)}
                onToggle={() => toggleHabit(habit.id)}
                onEdit={() => {
                  setEditingHabit(habit);
                  setModalVisible(true);
                }}
                onUpdate={handleUpdateHabit}
                onOpenCounter={() => {
                  setDetailHabitId(null);
                  setCounterHabitId(habit.id);
                }}
                onOpenTimer={() => {
                  setDetailHabitId(null);
                  setFocusHabit(habit);
                }}
              />
            </Modal>
          );
        })()}

      {counterHabit && (
        <Modal
          visible
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={() => setCounterHabitId(null)}
        >
          <CounterView
            habit={counterHabit}
            onIncrement={() => handleIncrement(counterHabit.id)}
            onDecrement={() => handleDecrement(counterHabit.id)}
            onComplete={() => handleCounterComplete(counterHabit.id)}
            onClose={() => setCounterHabitId(null)}
          />
        </Modal>
      )}

      <SettingsScreen
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        user={user}
        onUpdateName={handleUpdateName}
        onUpdateTheme={handleUpdateTheme}
        onCreateCategory={handleCreateCategory}
        onDeleteCategory={handleDeleteCategory}
        onOpenNotifications={() => {
          setSettingsVisible(false);
          setTimeout(() => setNotificationSettingsVisible(true), 300);
        }}
        onOpenData={() => {
          setSettingsVisible(false);
          setTimeout(() => setDataModalVisible(true), 300);
        }}
        onResetProgress={handleResetProgress}
      />

      <HabitModal
        key={`${modalVisible ? "open" : "closed"}-${editingHabit?.id ?? "new"}`}
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setEditingHabit(null);
        }}
        onCreate={handleCreateHabit}
        onUpdate={handleUpdateHabit}
        onCreateCategory={handleCreateCategory}
        editingHabit={editingHabit}
        user={user}
      />

      <LevelUpModal
        visible={levelUpVisible}
        level={user.level}
        reward={levelUpReward}
        onApply={handleApplyLevelUpReward}
        onClose={() => setLevelUpVisible(false)}
      />

      <NotificationSettings
        visible={notificationSettingsVisible}
        onClose={() => setNotificationSettingsVisible(false)}
        enabled={user.notificationsEnabled}
        hour={user.notificationHour}
        minute={user.notificationMinute}
        streakWarningEnabled={user.streakWarningEnabled}
        onChange={handleNotificationChange}
      />

      <DataManagementModal
        visible={dataModalVisible}
        onClose={() => setDataModalVisible(false)}
        habits={habits}
        user={user}
        onImport={handleImport}
      />

      <Modal
        visible={!!focusHabit}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setFocusHabit(null)}
      >
        {focusHabit && (
          <FocusTimerView
            habit={focusHabit}
            onComplete={handleCompleteFocus}
            onSaveProgress={handleSaveTimerProgress}
            onClose={() => setFocusHabit(null)}
          />
        )}
      </Modal>

      <JournalPromptModal
        visible={!!journalPromptHabit}
        habitTitle={journalPromptHabit?.title ?? ""}
        onSave={handleSaveJournalEntry}
        onSkip={handleSkipJournalPrompt}
      />

      <NotificationsScreen
        visible={notificationsVisible}
        notifications={notifications}
        onClose={() => setNotificationsVisible(false)}
        onMarkRead={markNotificationRead}
        onMarkAllRead={markAllNotificationsRead}
        onClearRead={clearReadNotifications}
        onNavigate={handleNavigateFromNotification}
      />

      {xpToast && <XpToast key={xpToast.key} amount={xpToast.amount} />}
      {newAchievement && (
        <AchievementToast
          key={newAchievement.id}
          achievement={newAchievement}
          onDismiss={() => setNewAchievement(null)}
        />
      )}
      {errorMessage && (
        <ErrorBanner
          message={errorMessage}
          onDismiss={() => setErrorMessage(null)}
        />
      )}
    </View>
  );
}
