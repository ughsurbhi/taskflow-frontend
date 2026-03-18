// src/components/TaskCard.tsx
'use client';
import { format } from 'date-fns';
import { CheckCircle2, Circle, Clock, Edit2, Trash2, AlertCircle, ArrowUp, Minus, ArrowDown } from 'lucide-react';
import { Task } from '@/types';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityConfig = {
  HIGH: { label: 'High', icon: ArrowUp, color: 'var(--danger)', bg: 'rgba(239,68,68,0.1)' },
  MEDIUM: { label: 'Medium', icon: Minus, color: 'var(--warning)', bg: 'rgba(245,158,11,0.1)' },
  LOW: { label: 'Low', icon: ArrowDown, color: 'var(--success)', bg: 'rgba(34,197,94,0.1)' },
};

const statusConfig = {
  PENDING: { label: 'Pending', color: 'var(--text-muted)', dot: '#5a5a7a' },
  IN_PROGRESS: { label: 'In Progress', color: 'var(--info)', dot: '#38bdf8' },
  COMPLETED: { label: 'Completed', color: 'var(--success)', dot: '#22c55e' },
};

export default function TaskCard({ task, onToggle, onEdit, onDelete }: Props) {
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];
  const PriorityIcon = priority.icon;
  const isCompleted = task.status === 'COMPLETED';
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !isCompleted;

  return (
    <div
      className="card group relative transition-all duration-200 hover:border-opacity-60"
      style={{
        borderColor: isCompleted ? 'var(--border)' : 'var(--border)',
        opacity: isCompleted ? 0.7 : 1,
      }}
    >
      {/* Priority accent bar */}
      <div className="absolute left-0 top-3 bottom-3 w-0.5 rounded-r"
        style={{ background: priority.color, opacity: 0.7 }} />

      <div className="p-4 pl-5">
        <div className="flex items-start gap-3">
          {/* Toggle */}
          <button
            onClick={() => onToggle(task.id)}
            className="mt-0.5 flex-shrink-0 transition-all duration-200 hover:scale-110"
            style={{ color: isCompleted ? 'var(--success)' : 'var(--text-muted)' }}
            title={isCompleted ? 'Mark incomplete' : 'Mark complete'}
          >
            {isCompleted ? <CheckCircle2 size={18} /> : <Circle size={18} />}
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3
                className="text-sm font-medium leading-snug"
                style={{
                  color: 'var(--text-primary)',
                  textDecoration: isCompleted ? 'line-through' : 'none',
                  textDecorationColor: 'var(--text-muted)',
                }}
              >
                {task.title}
              </h3>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                  onClick={() => onEdit(task)}
                  className="p-1.5 rounded-md transition-colors hover:bg-white/5"
                  style={{ color: 'var(--text-muted)' }}
                  title="Edit"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  onClick={() => onDelete(task.id)}
                  className="p-1.5 rounded-md transition-colors hover:bg-red-500/10"
                  style={{ color: 'var(--text-muted)' }}
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>

            {task.description && (
              <p className="mt-1 text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {task.description}
              </p>
            )}

            {/* Meta row */}
            <div className="mt-2.5 flex items-center gap-2 flex-wrap">
              {/* Status */}
              <span className="badge" style={{ background: 'transparent', color: status.color, padding: 0 }}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: status.dot }} />
                <span className="text-xs">{status.label}</span>
              </span>

              {/* Priority */}
              <span className="badge" style={{ background: priority.bg, color: priority.color }}>
                <PriorityIcon size={10} />
                {priority.label}
              </span>

              {/* Due date */}
              {task.dueDate && (
                <span
                  className="badge"
                  style={{
                    background: isOverdue ? 'rgba(239,68,68,0.1)' : 'rgba(255,255,255,0.04)',
                    color: isOverdue ? 'var(--danger)' : 'var(--text-muted)',
                  }}
                >
                  {isOverdue ? <AlertCircle size={10} /> : <Clock size={10} />}
                  {format(new Date(task.dueDate), 'MMM d')}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
