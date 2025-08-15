import { useState, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { DraggableTaskCard } from './DraggableTaskCard';
import type { Task } from '@shared/schema';

interface SortableTaskListProps {
  tasks: Task[];
  categoryId: string;
}

export function SortableTaskList({ tasks, categoryId }: SortableTaskListProps) {
  const [orderedTasks, setOrderedTasks] = useState(tasks);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Priority sorting function
  const sortTasksByPriority = (tasksToSort: Task[]) => {
    return [...tasksToSort].sort((a, b) => {
      // First, sort by completion status (incomplete tasks first)
      if (a.status === 'completed' && b.status !== 'completed') return 1;
      if (a.status !== 'completed' && b.status === 'completed') return -1;
      
      // Then sort by priority (high > medium > low)
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority as keyof typeof priorityOrder] || 0;
      const bPriority = priorityOrder[b.priority as keyof typeof priorityOrder] || 0;
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority; // Higher priority first
      }
      
      // Finally, sort by display order if priorities are equal
      return (a.displayOrder || 0) - (b.displayOrder || 0);
    });
  };

  // Update ordered tasks when tasks prop changes
  useEffect(() => {
    const sortedTasks = sortTasksByPriority(tasks);
    setOrderedTasks(sortedTasks);
  }, [tasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const reorderMutation = useMutation({
    mutationFn: async (taskUpdates: Array<{ id: string; displayOrder: number }>) => {
      await apiRequest('PUT', '/api/tasks/reorder', { taskUpdates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        title: 'Tasks Reordered',
        description: 'Your task order has been saved.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to save task order. Please try again.',
        variant: 'destructive',
      });
      // Revert to original order on error
      setOrderedTasks(tasks);
    },
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = orderedTasks.findIndex((task) => task.id === active.id);
      const newIndex = orderedTasks.findIndex((task) => task.id === over.id);

      const newOrderedTasks = arrayMove(orderedTasks, oldIndex, newIndex);
      
      // Re-sort to maintain priority ordering after drag
      const resortedTasks = sortTasksByPriority(newOrderedTasks);
      setOrderedTasks(resortedTasks);

      // Create task updates with new display orders
      const taskUpdates = resortedTasks.map((task, index) => ({
        id: task.id,
        displayOrder: index,
      }));

      reorderMutation.mutate(taskUpdates);
    }
  }

  if (orderedTasks.length === 0) {
    return null;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={orderedTasks.map(task => task.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {orderedTasks.map((task) => (
            <DraggableTaskCard key={task.id} task={task} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}