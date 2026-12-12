import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/layout/Navbar';
import { LandingPage } from './pages/LandingPage';
import { GroupsPage } from './pages/GroupsPage';
import { GroupDetailPage } from './pages/GroupDetailPage';

// Modals
import { CreateGroupModal } from './components/groups/CreateGroupModal';
import { EditGroupModal } from './components/groups/EditGroupModal';
import { AddMemberModal } from './components/groups/AddMemberModal';
import { AddExpenseModal } from './components/expenses/AddExpenseModal';
import { EditExpenseModal } from './components/expenses/EditExpenseModal';
import { ConfirmModal } from './components/ui/ConfirmModal';

import { api } from './services/api';
import { Toaster, toast } from 'sonner';

const getInitialRoute = () => {
  let hash = window.location.hash.replace(/^#\/?/, '');

  // Check query parameter style #group=grp_goa_trip_2026
  const matchGroupQuery = hash.match(/group=([^&]+)/);
  if (matchGroupQuery && matchGroupQuery[1]) {
    return { tab: 'group-detail', groupId: matchGroupQuery[1], subTab: 'overview' };
  }

  // Check path style #/group/:id/:subTab
  if (hash.startsWith('group/')) {
    const parts = hash.split('/');
    return { tab: 'group-detail', groupId: parts[1], subTab: parts[2] || 'overview' };
  }

  if (hash === 'landing') {
    return { tab: 'landing', groupId: null, subTab: 'overview' };
  }

  const appAliases = ['groups', 'dashboard', 'expenses', 'settings', 'analytics'];
  if (appAliases.includes(hash)) {
    return { tab: 'groups', groupId: null, subTab: 'overview' };
  }

  // If no hash in URL, restore from localStorage
  const saved = localStorage.getItem('splitmate_last_route');
  if (saved) {
    const clean = saved.replace(/^#\/?/, '');
    if (clean.startsWith('group/')) {
      const parts = clean.split('/');
      return { tab: 'group-detail', groupId: parts[1], subTab: parts[2] || 'overview' };
    }
    if (clean === 'landing') {
      return { tab: 'landing', groupId: null, subTab: 'overview' };
    }
    if (appAliases.includes(clean)) {
      return { tab: 'groups', groupId: null, subTab: 'overview' };
    }
  }

  // Default initial visit
  return { tab: 'landing', groupId: null, subTab: 'overview' };
};

const GROUPS_CACHE_KEY = 'splitmate_groups_cache';
const getGroupCacheKey = (groupId) => `splitmate_group_cache_${groupId}`;

const readStorageJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorageJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

export default function App() {
  const initial = getInitialRoute();
  const [currentTab, setCurrentTab] = useState(initial.tab);
  const [selectedGroupId, setSelectedGroupId] = useState(initial.groupId);
  const [groupSubTab, setGroupSubTab] = useState(initial.subTab);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Data states (hydrate from localStorage so reloads never flash blank or vanish)
  const [groups, setGroups] = useState(() => readStorageJson(GROUPS_CACHE_KEY, []));
  const [stats, setStats] = useState(null);
  const [currentGroupDetails, setCurrentGroupDetails] = useState(null);
  const [currentGroupExpenses, setCurrentGroupExpenses] = useState([]);
  const [currentGroupSettlements, setCurrentGroupSettlements] = useState(null);
  const [currentGroupReports, setCurrentGroupReports] = useState(null);

  const [loading, setLoading] = useState(false);

  // Modal states
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isEditGroupOpen, setIsEditGroupOpen] = useState(false);
  const [groupToEdit, setGroupToEdit] = useState(null);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isEditExpenseOpen, setIsEditExpenseOpen] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState(null);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  // Confirm delete modals
  const [confirmModalConfig, setConfirmModalConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Confirm',
    confirmVariant: 'danger',
    onConfirm: () => {},
  });

  // Load Groups and Dashboard stats
  const fetchGlobalData = useCallback(async () => {
    try {
      const [groupsRes, statsRes] = await Promise.allSettled([
        api.getGroups(),
        api.getDashboardStats(),
      ]);

      if (groupsRes.status === 'fulfilled') {
        const nextGroups = groupsRes.value?.data || [];
        setGroups(nextGroups);
        writeStorageJson(GROUPS_CACHE_KEY, nextGroups);
      } else {
        console.error('Failed to load groups:', groupsRes.reason);
      }

      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value?.data || null);
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  }, []);

  // Fetch full details for a group (hydrates from cache on reload and verifies against backend)
  const fetchGroupDetails = useCallback(async (groupId) => {
    if (!groupId) return;

    const cached = readStorageJson(getGroupCacheKey(groupId), null);
    if (cached?.group) {
      setCurrentGroupDetails(cached.group);
      setCurrentGroupExpenses(cached.expenses || []);
      setCurrentGroupSettlements(cached.settlements || null);
      setCurrentGroupReports(cached.reports || null);
    }

    try {
      if (!cached?.group) setLoading(true);
      const [groupRes, expensesRes, settlementsRes, reportsRes] = await Promise.allSettled([
        api.getGroupById(groupId),
        api.getGroupExpenses(groupId),
        api.getSettlements(groupId),
        api.getGroupReports(groupId),
      ]);

      if (groupRes.status === 'fulfilled' && groupRes.value?.data) {
        const nextGroup = groupRes.value.data;
        const nextExpenses =
          expensesRes.status === 'fulfilled'
            ? expensesRes.value?.data || []
            : cached?.expenses || [];
        const nextSettlements =
          settlementsRes.status === 'fulfilled'
            ? settlementsRes.value?.data || null
            : cached?.settlements || null;
        const nextReports =
          reportsRes.status === 'fulfilled'
            ? reportsRes.value?.data || null
            : cached?.reports || null;

        setCurrentGroupDetails(nextGroup);
        setCurrentGroupExpenses(nextExpenses);
        setCurrentGroupSettlements(nextSettlements);
        setCurrentGroupReports(nextReports);

        writeStorageJson(getGroupCacheKey(groupId), {
          group: nextGroup,
          expenses: nextExpenses,
          settlements: nextSettlements,
          reports: nextReports,
        });
      } else {
        const reasonMsg =
          groupRes.status === 'rejected' ? groupRes.reason?.message || '' : '';
        if (reasonMsg.toLowerCase().includes('not found')) {
          try {
            localStorage.removeItem(getGroupCacheKey(groupId));
          } catch {
            // Ignore storage errors
          }
          setCurrentGroupDetails(null);
          setCurrentGroupExpenses([]);
          setCurrentGroupSettlements(null);
          setCurrentGroupReports(null);
          setSelectedGroupId(null);
          setCurrentTab('groups');
          window.location.hash = '#/groups';
          localStorage.setItem('splitmate_last_route', '#/groups');
          toast.error('Group not found');
        } else if (!cached?.group) {
          toast.error('Failed to load group details');
        }
      }
    } catch (err) {
      if (!cached?.group) {
        toast.error('Failed to load group details');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Centralized Navigation Handler with URL and localStorage sync
  const handleNavigate = useCallback(
    (tab, groupId = null, subTab = 'overview') => {
      setCurrentTab(tab);
      if (tab === 'group-detail' && groupId) {
        setSelectedGroupId(groupId);
        setGroupSubTab(subTab);
        const targetHash = `#/group/${groupId}/${subTab}`;
        window.location.hash = targetHash;
        localStorage.setItem('splitmate_last_route', targetHash);
        fetchGroupDetails(groupId);
      } else {
        setSelectedGroupId(null);
        const targetHash = `#/${tab}`;
        window.location.hash = targetHash;
        localStorage.setItem('splitmate_last_route', targetHash);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [fetchGroupDetails]
  );

  // Sync route on mount and listen to hashchange (Back/Forward buttons)
  useEffect(() => {
    fetchGlobalData();
    const route = getInitialRoute();

    if (route.tab === 'group-detail' && route.groupId) {
      const targetHash = `#/group/${route.groupId}/${route.subTab}`;
      setSelectedGroupId(route.groupId);
      setGroupSubTab(route.subTab);
      fetchGroupDetails(route.groupId);
      window.location.hash = targetHash;
      localStorage.setItem('splitmate_last_route', targetHash);
    } else {
      const targetHash = `#/${route.tab}`;
      window.location.hash = targetHash;
      localStorage.setItem('splitmate_last_route', targetHash);
    }

    const handleHashChange = () => {
      const r = getInitialRoute();
      setCurrentTab(r.tab);
      if (r.tab === 'group-detail' && r.groupId) {
        setSelectedGroupId(r.groupId);
        setGroupSubTab(r.subTab);
        fetchGroupDetails(r.groupId);
      } else {
        setSelectedGroupId(null);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [fetchGlobalData, fetchGroupDetails]);

  // Open a group directly
  const handleOpenGroup = (groupId) => {
    handleNavigate('group-detail', groupId, 'overview');
  };

  // Share group link
  const handleShareGroup = (group) => {
    const gId = group._id || group.id;
    const shareUrl = `${window.location.origin}/#/group/${gId}/overview`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      toast.success('Shareable link copied to clipboard!', {
        description: `Anyone with this link can view and record expenses for ${group.name}.`,
      });
    } else {
      prompt('Copy shareable link:', shareUrl);
    }
  };

  // Group Handlers
  const handleGroupCreated = async (payload) => {
    const res = await api.createGroup(payload);
    await fetchGlobalData();
    const createdId = res.data._id || res.data.id;
    handleOpenGroup(createdId);
    toast.success('Group created successfully!');
  };

  const handleGroupUpdated = async (groupId, payload) => {
    await api.updateGroup(groupId, payload);
    await fetchGlobalData();
    if (selectedGroupId === groupId) {
      await fetchGroupDetails(groupId);
    }
  };

  const handleDeleteGroup = (group) => {
    const gId = group._id || group.id;
    setConfirmModalConfig({
      isOpen: true,
      title: `Delete "${group.name}"?`,
      message: 'This will permanently remove the group, all its expenses, and settlement records. This action cannot be undone.',
      confirmText: 'Delete Group',
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await api.deleteGroup(gId);
          toast.success('Group deleted successfully');
          setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
          await fetchGlobalData();
          if (selectedGroupId === gId) {
            handleNavigate('groups');
          }
        } catch (err) {
          toast.error(err.message || 'Failed to delete group');
        }
      },
    });
  };

  const handleClearGroupData = () => {
    if (!currentGroupDetails) return;
    const gId = currentGroupDetails._id || currentGroupDetails.id;
    setConfirmModalConfig({
      isOpen: true,
      title: 'Clear All Expenses & Settlements?',
      message: 'All bills and settlement transactions for this group will be wiped. Member profiles will be preserved.',
      confirmText: 'Clear All Data',
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await api.clearGroupData(gId);
          toast.success('Group expenses cleared successfully');
          setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
          fetchGroupDetails(gId);
          fetchGlobalData();
        } catch (err) {
          toast.error(err.message || 'Failed to clear data');
        }
      },
    });
  };

  // Member Handlers
  const handleAddMember = async (memberData) => {
    if (!selectedGroupId) return;
    await api.addMember(selectedGroupId, memberData);
    await fetchGroupDetails(selectedGroupId);
    await fetchGlobalData();
    toast.success(`Member "${memberData.name}" added to group!`);
  };

  const handleRemoveMember = (memberId) => {
    if (!selectedGroupId) return;
    setConfirmModalConfig({
      isOpen: true,
      title: 'Remove Member?',
      message: 'Are you sure you want to remove this member from the group?',
      confirmText: 'Remove',
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await api.removeMember(selectedGroupId, memberId);
          toast.success('Member removed');
          setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
          fetchGroupDetails(selectedGroupId);
        } catch (err) {
          toast.error(err.message || 'Cannot remove member with active expenses');
        }
      },
    });
  };

  // Expense Handlers
  const handleExpenseAdded = async (groupId, expenseData) => {
    await api.createExpense(groupId, expenseData);
    await fetchGroupDetails(groupId);
    await fetchGlobalData();
  };

  const handleExpenseUpdated = async (expenseId, expenseData) => {
    await api.updateExpense(expenseId, expenseData);
    if (selectedGroupId) {
      await fetchGroupDetails(selectedGroupId);
    }
    await fetchGlobalData();
  };

  const handleDeleteExpense = (expense) => {
    setConfirmModalConfig({
      isOpen: true,
      title: `Delete "${expense.description}"?`,
      message: 'This expense will be permanently deleted and all member balances will be recalculated immediately.',
      confirmText: 'Delete Expense',
      confirmVariant: 'danger',
      onConfirm: async () => {
        try {
          await api.deleteExpense(expense._id || expense.id);
          toast.success('Expense deleted successfully');
          setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }));
          if (selectedGroupId) {
            await fetchGroupDetails(selectedGroupId);
          }
          await fetchGlobalData();
        } catch (err) {
          toast.error('Failed to delete expense');
        }
      },
    });
  };

  // Settlement Handlers
  const handleRecordSettlement = async (settlementData) => {
    if (!selectedGroupId) return;
    await api.createSettlement(selectedGroupId, settlementData);
    await fetchGroupDetails(selectedGroupId);
    await fetchGlobalData();
  };

  const handleDeleteSettlement = async (settlementId) => {
    try {
      await api.deleteSettlement(settlementId);
      toast.success('Settlement rolled back');
      if (selectedGroupId) {
        await fetchGroupDetails(selectedGroupId);
      }
      await fetchGlobalData();
    } catch (err) {
      toast.error('Failed to delete settlement');
    }
  };

  // Navigation title logic
  const getPageTitle = () => {
    if (currentTab === 'group-detail' && currentGroupDetails) {
      return currentGroupDetails.name;
    }
    return 'SplitMate';
  };

  return (
    <div className="min-h-screen bg-[#000000] text-slate-100 flex flex-col font-sans selection:bg-[#1E6EF3] selection:text-white">
      <Toaster position="top-right" theme="dark" closeButton />

      {/* If Landing Page is active */}
      {currentTab === 'landing' ? (
        <LandingPage
          onGetStarted={() => handleNavigate('groups')}
          onExploreFeatures={() => {
            const el = document.getElementById('primitives');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      ) : (
        /* Clean Single-Page Workspace Shell (No Sidebar) */
        <div className="flex-1 flex flex-col min-h-screen">
          {/* Top Minimal Floating Header */}
          <Navbar
            pageTitle={getPageTitle()}
            onNavigateLanding={() => handleNavigate('landing')}
            currentGroup={currentTab === 'group-detail' ? currentGroupDetails : null}
            onBack={
              currentTab === 'group-detail'
                ? () => handleNavigate('groups')
                : null
            }
            onShareGroup={() => currentGroupDetails && handleShareGroup(currentGroupDetails)}
          />

          {/* Main Content Body */}
          <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
            {currentTab === 'group-detail' ? (
              currentGroupDetails ? (
                <GroupDetailPage
                  group={currentGroupDetails}
                  expenses={currentGroupExpenses}
                  balances={currentGroupDetails.balances || []}
                  settlementsData={currentGroupSettlements}
                  onOpenAddExpense={() => setIsAddExpenseOpen(true)}
                  onOpenEditExpense={(exp) => {
                    setExpenseToEdit(exp);
                    setIsEditExpenseOpen(true);
                  }}
                  onDeleteExpense={handleDeleteExpense}
                  onOpenEditGroup={(g) => {
                    setGroupToEdit(g);
                    setIsEditGroupOpen(true);
                  }}
                  onOpenAddMember={() => setIsAddMemberOpen(true)}
                  onDeleteGroup={handleDeleteGroup}
                  onRecordSettlement={handleRecordSettlement}
                  onDeleteSettlement={handleDeleteSettlement}
                />
              ) : (
                <div className="py-20 text-center text-sm text-slate-400">
                  Loading group...
                </div>
              )
            ) : (
              <GroupsPage
                groups={groups}
                onCreateGroup={handleGroupCreated}
                onOpenGroup={handleOpenGroup}
                onDeleteGroup={handleDeleteGroup}
                onShareGroup={handleShareGroup}
              />
            )}
          </main>
        </div>
      )}

      {/* Global Modals */}
      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        onGroupCreated={handleGroupCreated}
      />

      <EditGroupModal
        isOpen={isEditGroupOpen}
        onClose={() => {
          setIsEditGroupOpen(false);
          setGroupToEdit(null);
        }}
        group={groupToEdit}
        onGroupUpdated={handleGroupUpdated}
      />

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        group={currentGroupDetails || groups[0]}
        onExpenseAdded={handleExpenseAdded}
      />

      <EditExpenseModal
        isOpen={isEditExpenseOpen}
        onClose={() => {
          setIsEditExpenseOpen(false);
          setExpenseToEdit(null);
        }}
        expense={expenseToEdit}
        group={currentGroupDetails || groups.find((g) => g._id === expenseToEdit?.groupId) || groups[0]}
        onExpenseUpdated={handleExpenseUpdated}
      />

      <AddMemberModal
        isOpen={isAddMemberOpen}
        onClose={() => setIsAddMemberOpen(false)}
        onMemberAdded={handleAddMember}
      />

      <ConfirmModal
        isOpen={confirmModalConfig.isOpen}
        onClose={() => setConfirmModalConfig((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModalConfig.onConfirm}
        title={confirmModalConfig.title}
        message={confirmModalConfig.message}
        confirmText={confirmModalConfig.confirmText}
        confirmVariant={confirmModalConfig.confirmVariant}
      />
    </div>
  );
}
