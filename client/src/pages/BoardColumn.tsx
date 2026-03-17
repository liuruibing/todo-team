import { useState, useEffect } from 'react'
import { taskApi } from '../api'
import { Board, Task } from '../types'

interface BoardColumnProps {
  board: Board
  onTaskClick: (task: Task) => void
  onCreateTask: (title: string) => void
}

export default function BoardColumn({ board, onTaskClick, onCreateTask }: BoardColumnProps) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')

  useEffect(() => {
    loadTasks()
  }, [board.id])

  const loadTasks = async () => {
    try {
      const res = await taskApi.list(board.id)
      setTasks(res.data)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-red-500'
      case 'high': return 'border-orange-500'
      case 'medium': return 'border-yellow-500'
      default: return 'border-gray-300'
    }
  }

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault()
    if (newTaskTitle.trim()) {
      onCreateTask(newTaskTitle.trim())
      setNewTaskTitle('')
      setShowAdd(false)
    }
  }

  if (loading) {
    return <div className="w-72 bg-gray-100 rounded-lg p-4 flex-shrink-0">加载中...</div>
  }

  return (
    <div className="w-72 bg-gray-100 rounded-lg p-4 flex-shrink-0">
      <h3 className="font-semibold text-gray-700 mb-3 flex items-center justify-between">
        {board.name}
        <span className="text-xs bg-gray-200 px-2 py-0.5 rounded-full">{tasks.length}</span>
      </h3>
      <div className="space-y-2 overflow-y-auto max-h-[calc(100vh-250px)]">
        {tasks.map((task) => (
          <div
            key={task.id}
            onClick={() => onTaskClick(task)}
            className={`bg-white p-3 rounded-lg shadow-sm border-l-4 cursor-pointer hover:shadow-md transition ${getPriorityColor(task.priority)}`}
          >
            <h4 className="font-medium text-gray-800">{task.title}</h4>
            {task.description && (
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
            )}
            <div className="flex items-center justify-between mt-2">
              {task.assignee && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                  {task.assignee.name}
                </span>
              )}
              {task.dueDate && (
                <span className="text-xs text-gray-400">
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        ))}
        
        {showAdd ? (
          <form onSubmit={handleAddTask} className="mt-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="输入任务标题"
              className="w-full border rounded px-2 py-1 text-sm"
              autoFocus
            />
            <div className="flex gap-1 mt-1">
              <button type="submit" className="text-xs bg-blue-600 text-white px-2 py-1 rounded">添加</button>
              <button type="button" onClick={() => setShowAdd(false)} className="text-xs text-gray-500">取消</button>
            </div>
          </form>
        ) : (
          <button onClick={() => setShowAdd(true)} className="w-full py-2 text-gray-500 hover:bg-gray-200 rounded text-sm">
            + 添加任务
          </button>
        )}
      </div>
    </div>
  )
}