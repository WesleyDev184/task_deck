import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TaskStatusEnum } from '@/http/task/enums/task-status.enum'
import { useDroppable } from '@dnd-kit/core'
import type { ReactNode } from 'react'
import { CreateTaskDialog } from './create-task-dialog'

export interface BoardColumnProps {
  id: TaskStatusEnum
  label: string
  colorDot: string
  count?: number
  children: ReactNode
}

export function BoardColumn({
  id,
  label,
  colorDot,
  count = 0,
  children,
}: BoardColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  })

  return (
    <div
      ref={setNodeRef}
      className={`shrink-0 w-72 sm:w-80 h-full rounded-xl p-3 sm:p-4 flex flex-col shadow-lg border-2 transition-all duration-300 ${
        isOver
          ? 'border-ring bg-card shadow-xl'
          : 'border-border bg-card/50 hover:shadow-xl'
      }`}
    >
      <div className='flex items-center gap-2 mb-3 sm:mb-4'>
        <div
          className={`h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full ${colorDot}`}
        ></div>
        <h3 className='font-bold text-xs sm:text-sm text-foreground uppercase tracking-wider'>
          {label}
        </h3>
        <span className='ml-auto text-xs font-semibold text-muted-foreground bg-muted px-1.5 sm:px-2 py-0.5 sm:py-1 rounded'>
          {count}
        </span>
      </div>

      <div className='h-px bg-border mb-2 sm:mb-3'></div>

      <ScrollArea className='flex-1 overflow-y-auto'>
        <div className='flex flex-col gap-2'>{children}</div>
      </ScrollArea>

      <CreateTaskDialog status={id}>
        <Button
          variant={'ghost'}
          className='w-full mt-2 sm:mt-3 p-2 rounded-lg border border-dashed border-border hover:border-ring text-muted-foreground hover:text-foreground text-xs sm:text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2'
        >
          <span className='text-lg'>+</span>
          Adicionar
        </Button>
      </CreateTaskDialog>
    </div>
  )
}
