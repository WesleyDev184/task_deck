import { useTheme } from '@/hooks/use-theme'
import { useUpdateTaskMutation } from '@/http/task/task-query'
import { BlockNoteSchema, defaultBlockSpecs } from '@blocknote/core'
import { BlockNoteView } from '@blocknote/mantine'
import { useCreateBlockNote, useEditorChange } from '@blocknote/react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

function debounce<F extends (...args: any) => void>(func: F, waitFor: number) {
  let timeout: NodeJS.Timeout | null = null

  const debounced = (...args: Parameters<F>) => {
    if (timeout !== null) {
      clearTimeout(timeout)
    }
    timeout = setTimeout(() => func(...args), waitFor)
  }

  return debounced
}

const AUTOSAVE_DEBOUNCE_INTERVAL = 20000 // 20 seconds

type TaskEditorProps = {
  content?: string
  title: string
  taskId: string
}

export function TaskEditor({ content, title, taskId }: TaskEditorProps) {
  const { theme } = useTheme()
  const [isInitialized, setIsInitialized] = useState(false)

  const updateTask = useUpdateTaskMutation()

  const { audio, image, video, file, ...remainingBlockSpecs } =
    defaultBlockSpecs

  const schema = BlockNoteSchema.create({
    blockSpecs: {
      ...remainingBlockSpecs,
    },
  })

  const editor = useCreateBlockNote({
    schema,
  })

  useEffect(() => {
    if (editor && content && !isInitialized) {
      const blocks = editor.tryParseHTMLToBlocks(content)
      editor.replaceBlocks(editor.document, blocks)
      setIsInitialized(true)
    } else if (!content) {
      const blocks = editor.tryParseHTMLToBlocks(`<h1>${title}</h1>`)
      editor.replaceBlocks(editor.document, blocks)
      setIsInitialized(true)
    }
  }, [editor, content, isInitialized])

  const saveContent = useCallback(
    async (document: string) => {
      try {
        await updateTask.mutateAsync({
          id: taskId,
          data: { content: document },
        })

        toast.success('Projeto salvo com sucesso!')
      } catch (error) {
        console.error('Error auto-saving project:', error)
        toast.error('Ocorreu um erro ao salvar o projeto.')
      }
    },
    [editor, updateTask, taskId],
  )

  const debouncedSave = useCallback(
    debounce((document: string) => {
      saveContent(document)
    }, AUTOSAVE_DEBOUNCE_INTERVAL),
    [saveContent],
  )
  useEditorChange(editor => {
    if (!isInitialized) {
      return
    }

    const html = editor.blocksToHTMLLossy(editor.document)
    debouncedSave(html)
  }, editor)

  return (
    <div className='border rounded-lg overflow-hidden max-w-full'>
      <div className='max-h-[600px] overflow-y-auto'>
        <BlockNoteView
          editor={editor}
          theme={theme === 'dark' ? 'dark' : 'light'}
        />
      </div>
    </div>
  )
}
