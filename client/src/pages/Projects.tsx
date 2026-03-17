import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { projectApi } from '../api'

interface Project {
  id: number
  name: string
  description?: string
  key: string
  owner: { id: number; name: string; email: string }
  _count: { boards: number; members: number }
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [newProject, setNewProject] = useState({ name: '', key: '', description: '' })
  const navigate = useNavigate()

  useEffect(() => {
    loadProjects()
  }, [])

  const loadProjects = async () => {
    try {
      const res = await projectApi.list()
      setProjects(res.data)
    } catch (error) {
      console.error('Failed to load projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await projectApi.create(newProject)
      setShowModal(false)
      setNewProject({ name: '', key: '', description: '' })
      loadProjects()
    } catch (error: any) {
      alert(error.response?.data?.error || '创建失败')
    }
  }

  if (loading) return <div>加载中...</div>

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">我的项目</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          创建项目
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          暂无项目，点击"创建项目"开始
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <div
              key={project.id}
              onClick={() => navigate(`/projects/${project.id}`)}
              className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-lg font-semibold">{project.name}</h3>
                <span className="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded">
                  {project.key}
                </span>
              </div>
              {project.description && (
                <p className="text-gray-500 text-sm mb-4">{project.description}</p>
              )}
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>👥 {project._count.members} 成员</span>
                <span>📋 {project._count.boards} 看板</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">创建项目</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">项目名称</label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">项目 Key</label>
                <input
                  type="text"
                  value={newProject.key}
                  onChange={(e) => setNewProject({ ...newProject, key: e.target.value.toUpperCase() })}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="如 TODO"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">描述（可选）</label>
                <textarea
                  value={newProject.description}
                  onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  className="w-full border rounded-lg px-3 py-2"
                  rows={3}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-50"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  创建
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
