import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { TaskQuery } from '@/http/task/task-query'
import '@blocknote/core/fonts/inter.css'
import '@blocknote/mantine/style.css'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { Info } from 'lucide-react'
import { Suspense } from 'react'
import { CommentsSection } from './-components/comments-section'
import { EditTaskDialog } from './-components/edit-task-dialog'
import { RecentHistory } from './-components/recent-history'
import { TaskEditor } from './-components/task-editor'
import { TaskInformation } from './-components/task-information'
import { TaskLoading } from './-components/task-loading'

export const Route = createFileRoute('/_ptd/task/$taskId')({
  component: RouteComponent,
  loader: ({ params, context: { queryClient } }) =>
    queryClient.ensureQueryData(TaskQuery(params.taskId)),
  head: ({ loaderData }) => ({
    meta: [
      {
        name: 'description',
        content: loaderData?.description ?? '',
      },
      {
        title: `TaskDeck - ${loaderData?.title ?? ''}`,
      },
    ],
  }),
})

function RouteComponent() {
  const { taskId } = Route.useParams()
  const { data: task, error } = useSuspenseQuery(TaskQuery(taskId))

  if (error) {
    return <div className='p-6 text-red-500'>Error loading task</div>
  }

  if (!task) {
    return <div className='p-6'>No task data</div>
  }

  return (
    <Suspense fallback={<TaskLoading />}>
      <div className='h-full flex flex-col bg-background'>
        <div className='border-b px-3 sm:px-6 py-3 sm:py-4 shrink-0 flex items-center justify-between gap-2'>
          <h1 className='text-xl sm:text-3xl font-bold line-clamp-1'>
            {task.title}
          </h1>
          <div className='flex items-center gap-2'>
            {/* Mobile Info Button */}
            <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant='outline'
                  size='icon'
                  className='lg:hidden'
                  aria-label='Task information'
                >
                  <Info className='h-4 w-4' />
                </Button>
              </SheetTrigger>
              <SheetContent side='right' className='w-[85vw] sm:w-[400px]'>
                <SheetHeader>
                  <SheetTitle>Task Information</SheetTitle>
                </SheetHeader>
                <div className='mt-6 overflow-y-auto max-h-[calc(100vh-120px)]'>
                  <TaskInformation task={task} inSheet />
                </div>
              </SheetContent>
            </Sheet>
            <EditTaskDialog task={task} />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className='grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 p-3 sm:p-6 flex-1 overflow-hidden'>
          <div className='lg:col-span-3 overflow-hidden order-2 lg:order-1'>
            <ScrollArea className='h-full'>
              <div className='pr-0 sm:pr-4 space-y-4 sm:space-y-6'>
                {/* Editor Section */}
                <TaskEditor
                  content={task.content}
                  title={task.title}
                  taskId={task.id}
                />

                {/* Recent History Section */}
                <RecentHistory history={task.history} />

                {/* Comments Section */}
                <CommentsSection comments={task.comments} taskId={task.id} />
              </div>
            </ScrollArea>
          </div>

          {/* Task Information - Hidden on mobile */}
          <div className='order-1 lg:order-2 hidden lg:block'>
            <TaskInformation task={task} />
          </div>
        </div>
      </div>
    </Suspense>
  )
}
