import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { EmailsQuery } from '@/http/auth/auth.query'
import type { TaskCommentDto } from '@/http/task/dto/task-dto'
import { useCreateTaskCommentMutation } from '@/http/task/task-comment-query'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'

type CommentsSectionProps = {
  comments?: TaskCommentDto[]
  taskId: string
}

export function CommentsSection({ comments, taskId }: CommentsSectionProps) {
  const [commentContent, setCommentContent] = useState('')
  const assigneesIds = Array.from(
    new Set(comments?.map(comment => comment.authorId) || []),
  )
  const { data: emailMap } = useSuspenseQuery(EmailsQuery(assigneesIds))

  const createComment = useCreateTaskCommentMutation(taskId)

  const handleCreateComment = async () => {
    if (!commentContent.trim()) {
      return
    }

    await createComment.mutateAsync(commentContent)
    setCommentContent('')
  }

  return (
    <div className='max-w-full'>
      <h2 className='text-base sm:text-lg font-semibold mb-3'>
        Comments ({comments?.length ?? 0})
      </h2>
      {/* Add Comment Form */}
      <div className='my-4 sm:my-6 pt-4 sm:pt-6 border-t'>
        <div className='space-y-2 sm:space-y-3'>
          <Textarea
            placeholder='Add a comment...'
            value={commentContent}
            onChange={e => setCommentContent(e.target.value)}
            disabled={createComment.isPending}
            className='resize-none text-sm min-h-[60px] max-h-[200px]'
            rows={3}
          />
          <Button
            onClick={handleCreateComment}
            disabled={!commentContent.trim() || createComment.isPending}
            className='w-full text-sm'
          >
            {createComment.isPending ? 'Adding comment...' : 'Add Comment'}
          </Button>
        </div>
      </div>

      <div className='space-y-2 sm:space-y-3'>
        {comments && comments.length > 0 ? (
          comments.map(comment => (
            <div
              key={comment.id}
              className='border rounded-lg p-3 sm:p-4 break-inside-avoid'
            >
              <p className='text-xs sm:text-sm text-muted-foreground mb-2 truncate'>
                {emailMap[comment.authorId]} •{' '}
                {new Date(comment.createdAt).toLocaleDateString('pt-BR')}
              </p>
              <p className='text-sm whitespace-pre-wrap wrap-break-word'>
                {comment.content}
              </p>
            </div>
          ))
        ) : (
          <p className='text-sm text-muted-foreground'>No comments yet</p>
        )}
      </div>
    </div>
  )
}
