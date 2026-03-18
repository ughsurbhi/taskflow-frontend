// src/app/dashboard/page.tsx
'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Plus, Search, LogOut, Zap, ChevronLeft, ChevronRight,
  ListTodo, CheckCircle2, Clock, Loader2, SlidersHorizontal, X
} from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { tasksService } from '@/lib/tasks.service';
import { Task, TaskFilters, TaskStatus, Priority } from '@/types';
import TaskCard from '@/components/TaskCard';
import TaskModal from '@/components/TaskModal';
import DeleteDialog from '@/components/DeleteDialog';
import { AxiosError } from 'axios';

export default function DashboardPage() {
  const isAuthenticated = useAuthGuard();
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [filters, setFilters] = useState<TaskFilters>({ page: 1, limit: 10, search: '', status: '', priority: '' });
  const [isFetching, setIsFetching] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  const fetchTasks = useCallback(async (f: TaskFilters) => {
    setIsFetching(true);
    try {
      const res = await tasksService.getAll(f);
      setTasks(res.data);
      setTotalTasks(res.pagination.total);
      setPagination({ page: res.pagination.page, limit: res.pagination.limit, totalPages: res.pagination.totalPages });
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setIsFetching(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) fetchTasks(filters);
  }, [isAuthenticated, filters, fetchTasks]);

  const handleSearchChange = (val: string) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(() => {
      setFilters((f) => ({ ...f, search: val, page: 1 }));
    }, 400);
  };

  const handleFilterChange = (key: keyof TaskFilters, val: string) => {
    setFilters((f) => ({ ...f, [key]: val, page: 1 }));
  };

  const handlePage = (dir: number) => {
    setFilters((f) => ({ ...f, page: Math.max(1, Math.min(pagination.totalPages, (f.page || 1) + dir)) }));
  };

  const handleSave = async (data: Parameters<typeof tasksService.create>[0]) => {
    setIsSaving(true);
    try {
      if (editTask) {
        await tasksService.update(editTask.id, data);
        toast.success('Task updated');
      } else {
        await tasksService.create(data);
        toast.success('Task created');
      }
      setShowModal(false);
      setEditTask(null);
      fetchTasks(filters);
    } catch (err) {
      const msg = (err as AxiosError<{ message: string }>)?.response?.data?.message || 'Failed to save task';
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const updated = await tasksService.toggle(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      toast.success(updated.status === 'COMPLETED' ? '✓ Task completed' : 'Task reopened');
    } catch {
      toast.error('Failed to update task');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await tasksService.delete(deleteId);
      toast.success('Task deleted');
      setDeleteId(null);
      fetchTasks(filters);
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const pendingCount = tasks.filter((t) => t.status === 'PENDING').length;
  const inProgressCount = tasks.filter((t) => t.status === 'IN_PROGRESS').length;

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b" style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(12px)', borderColor: 'var(--border)' }}>
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
              <Zap size={15} className="text-white" />
            </div>
            <span className="font-bold text-base" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
              TaskFlow
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user && (
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white"
                  style={{ background: 'var(--accent)' }}>
                  {user.name[0].toUpperCase()}
                </div>
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{user.name}</span>
              </div>
            )}
            <button onClick={handleLogout} className="btn-ghost py-1.5 px-3 text-xs">
              <LogOut size={13} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Title row */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
              My Tasks
            </h1>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              {totalTasks} task{totalTasks !== 1 ? 's' : ''} total
            </p>
          </div>
          <button onClick={() => { setEditTask(null); setShowModal(true); }} className="btn-primary">
            <Plus size={15} /> New Task
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {[
            { label: 'Pending', count: pendingCount, icon: Clock, color: 'var(--text-muted)' },
            { label: 'In Progress', count: inProgressCount, icon: ListTodo, color: 'var(--info)' },
            { label: 'Completed', count: completedCount, icon: CheckCircle2, color: 'var(--success)' },
          ].map(({ label, count, icon: Icon, color }) => (
            <div key={label} className="card p-4 text-center">
              <Icon size={16} className="mx-auto mb-1" style={{ color }} />
              <div className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                {count}
              </div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Search + filters */}
        <div className="mb-5 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="input pl-9"
                placeholder="Search tasks..."
                defaultValue={filters.search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? 'btn-primary px-3' : 'btn-ghost px-3'}
            >
              <SlidersHorizontal size={15} />
            </button>
          </div>

          {showFilters && (
            <div className="card p-4 grid grid-cols-2 gap-3 animate-fade-in">
              <div>
                <label className="label">Status</label>
                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className="input"
                >
                  <option value="">All statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>
              <div>
                <label className="label">Priority</label>
                <select
                  value={filters.priority || ''}
                  onChange={(e) => handleFilterChange('priority', e.target.value as Priority | '')}
                  className="input"
                >
                  <option value="">All priorities</option>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              {(filters.status || filters.priority) && (
                <button
                  className="col-span-2 btn-ghost text-xs py-1.5"
                  onClick={() => setFilters((f) => ({ ...f, status: '', priority: '', page: 1 }))}
                >
                  <X size={12} /> Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Task list */}
        {isFetching ? (
          <div className="flex items-center justify-center py-20" style={{ color: 'var(--text-muted)' }}>
            <Loader2 size={24} className="animate-spin" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="card flex flex-col items-center justify-center py-20 text-center">
            <ListTodo size={40} className="mb-3 opacity-30" style={{ color: 'var(--accent)' }} />
            <p className="font-medium" style={{ color: 'var(--text-secondary)' }}>No tasks found</p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {filters.search || filters.status || filters.priority
                ? 'Try adjusting your filters'
                : 'Create your first task to get started'}
            </p>
            {!filters.search && !filters.status && !filters.priority && (
              <button
                onClick={() => { setEditTask(null); setShowModal(true); }}
                className="btn-primary mt-4 text-sm"
              >
                <Plus size={14} /> New Task
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onEdit={(t) => { setEditTask(t); setShowModal(true); }}
                onDelete={setDeleteId}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              onClick={() => handlePage(-1)}
              disabled={pagination.page <= 1}
              className="btn-ghost py-1.5 px-3"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => handlePage(1)}
              disabled={pagination.page >= pagination.totalPages}
              className="btn-ghost py-1.5 px-3"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      {showModal && (
        <TaskModal
          task={editTask}
          onSave={handleSave}
          onClose={() => { setShowModal(false); setEditTask(null); }}
          isLoading={isSaving}
        />
      )}
      {deleteId && (
        <DeleteDialog
          onConfirm={handleDelete}
          onClose={() => setDeleteId(null)}
          isLoading={isDeleting}
        />
      )}
    </div>
  );
}
