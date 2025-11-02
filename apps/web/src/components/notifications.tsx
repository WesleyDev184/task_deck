'use client'

import { useNotificationWebSocket } from '@/hooks/use-notification-websocket'
import {
  NotificationCategoryEnum,
  type NotificationDTO,
} from '@/http/notification/dto/notification.dto'
import { CATEGORY_COLORS } from '@/utils/color-state'
import { Link } from '@tanstack/react-router'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bell, CheckCircle2, MessageSquare, UserPlus, X } from 'lucide-react'
import { parseAsBoolean, useQueryState } from 'nuqs'
import { Button } from './ui/button'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { ScrollArea } from './ui/scroll-area'

function getCategoryIcon(category: NotificationCategoryEnum) {
  switch (category) {
    case NotificationCategoryEnum.ASSIGNMENT:
      return <UserPlus className='w-4 h-4' />
    case NotificationCategoryEnum.CHANGE_STATUS:
      return <CheckCircle2 className='w-4 h-4' />
    case NotificationCategoryEnum.NEW_COMMENT:
      return <MessageSquare className='w-4 h-4' />
    default:
      return <Bell className='w-4 h-4' />
  }
}

function NotificationItem({
  notification,
  onRead,
}: {
  notification: NotificationDTO
  onRead: (id: string) => void
}) {
  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
    locale: ptBR,
  })

  return (
    <div className='p-4 border-b last:border-b-0 rounded-md bg-card hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors relative'>
      <Link
        to='/task/$taskId'
        params={{ taskId: notification.taskId }}
        className='flex items-start gap-3'
      >
        <div
          className={`inline-flex items-center justify-center rounded-md p-2 shrink-0 ${CATEGORY_COLORS[notification.category]}`}
          title={notification.category}
        >
          {getCategoryIcon(notification.category)}
        </div>
        <div className='flex-1 min-w-0'>
          <h4 className='font-semibold text-sm text-gray-900 dark:text-gray-50 truncate'>
            {notification.title}
          </h4>
          <p className='text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1'>
            {notification.content}
          </p>
          <p className='text-xs text-gray-500 dark:text-gray-500 mt-2'>
            {timeAgo}
          </p>
        </div>
      </Link>
      <div>
        <Button
          variant='ghost'
          size={'icon'}
          className='absolute top-2 right-2 text-xs text-gray-500 dark:text-gray-400'
          onClick={() => onRead(notification.id)}
        >
          <X className='w-4 h-4' />
        </Button>
      </div>
    </div>
  )
}

export function Notifications() {
  const [open, setOpen] = useQueryState(
    'notifications',
    parseAsBoolean.withDefault(false),
  )

  // Hook para receber notificações via Socket.IO
  const {
    notifications: wsNotifications,
    isConnected,
    error,
    removeNotification,
  } = useNotificationWebSocket()

  const unreadCount = wsNotifications.length

  function handleReadNotification(notificationId: string) {
    removeNotification(notificationId)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant='outline' size='icon' className='relative'>
          <Bell className='w-5 h-5 text-primary' />
          {unreadCount > 0 && (
            <span className='absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full' />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-80 border border-input rounded-md p-3'
        align='end'
      >
        <div className='border-b px-4 py-3'>
          <div className='flex items-center justify-between'>
            <h2 className='font-semibold text-sm'>Notificações</h2>
            {isConnected && (
              <span className='text-xs text-green-600 dark:text-green-400'>
                ✓ Conectado
              </span>
            )}
            {error && (
              <span className='text-xs text-red-600 dark:text-red-400'>
                ✗ Erro
              </span>
            )}
          </div>
          <p className='text-xs text-gray-600 dark:text-gray-400'>
            {unreadCount} {unreadCount === 1 ? 'notificação' : 'notificações'}
          </p>
        </div>
        <ScrollArea className='max-h-96 overflow-auto'>
          {wsNotifications.length > 0 ? (
            <div className='flex flex-col gap-2'>
              {wsNotifications.map(notification => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onRead={handleReadNotification}
                />
              ))}
            </div>
          ) : (
            <div className='p-8 text-center'>
              <p className='text-sm text-gray-500 dark:text-gray-400'>
                Nenhuma notificação no momento
              </p>
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  )
}
