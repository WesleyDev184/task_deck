'use client'

import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useAuth } from '@/hooks/use-auth'
import { UsersQuery } from '@/http/auth/auth.query'
import { cn } from '@/utils/utils'
import { useQuery } from '@tanstack/react-query'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { useEffect, useState } from 'react'

type AssigneesSelectProps = {
  selectedIds: string[]
  onChange: (ids: string[]) => void
}

export function AssigneesSelect({
  selectedIds,
  onChange,
}: AssigneesSelectProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')

  const { userId } = useAuth()

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    if (!open) {
      setSearchTerm('')
      setDebouncedSearchTerm('')
    }
  }, [open])

  const { data: paginatedData, isLoading } = useQuery(
    UsersQuery({
      page: 1,
      size: 20,
      search: debouncedSearchTerm || undefined,
    }),
  )

  const users = [
    ...(paginatedData?.data.filter(user => user.id !== userId) || []),
  ]

  const handleSelect = (userId: string) => {
    const newIds = selectedIds.includes(userId)
      ? selectedIds.filter(id => id !== userId)
      : [...selectedIds, userId]
    onChange(newIds)
  }

  const handleRemove = (userId: string) => {
    onChange(selectedIds.filter(id => id !== userId))
  }

  const selectedUsers = users.filter(user => selectedIds.includes(user.id))

  return (
    <div className='flex flex-col gap-3'>
      {selectedUsers.length > 0 && (
        <div className='flex flex-wrap gap-2'>
          {selectedUsers.map(user => (
            <div
              key={user.id}
              className='inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm'
            >
              <span>{user.email}</span>
              <button
                onClick={() => handleRemove(user.id)}
                className='inline-flex items-center text-muted-foreground hover:text-foreground'
                type='button'
              >
                <X className='h-3 w-3' />
              </button>
            </div>
          ))}
        </div>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            role='combobox'
            aria-expanded={open}
            className='w-full justify-between'
          >
            {selectedIds.length > 0
              ? `${selectedIds.length} assignee${selectedIds.length !== 1 ? 's' : ''} selecionado${selectedIds.length !== 1 ? 's' : ''}`
              : 'Selecione os assignees...'}
            <ChevronsUpDown className='opacity-50' />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-full p-0'>
          <Command shouldFilter={false}>
            <CommandInput
              placeholder='Buscar por email ou nome de usuário...'
              className='h-9'
              value={searchTerm}
              onValueChange={setSearchTerm}
            />
            <CommandList>
              {isLoading ? (
                <CommandEmpty>Carregando usuários...</CommandEmpty>
              ) : !users || users.length === 0 ? (
                <CommandEmpty>
                  Nenhum usuário encontrado. (Total: {users?.length || 0})
                </CommandEmpty>
              ) : (
                <>
                  <CommandGroup
                    heading={`Usuários disponíveis (${users.length})`}
                  >
                    {users.map(user => {
                      console.log('Renderizando usuário:', user)
                      return (
                        <CommandItem
                          key={user.id}
                          value={user.id}
                          onSelect={() => {
                            console.log('Selecionado:', user.id)
                            handleSelect(user.id)
                          }}
                        >
                          <Check
                            className={cn(
                              'mr-2 h-4 w-4',
                              selectedIds.includes(user.id)
                                ? 'opacity-100'
                                : 'opacity-0',
                            )}
                          />
                          <div className='flex flex-col'>
                            <span className='font-medium'>{user.username}</span>
                            <span className='text-sm text-muted-foreground'>
                              {user.email}
                            </span>
                          </div>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                </>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}
