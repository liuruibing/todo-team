import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { projectApi, boardApi, taskApi } from '../api';
import type { Project, Board, Task } from '../types';

type TaskStatus = 'todo' | 'in-progress' | 'done';

const statusLabels: Record<TaskStatus, string> = {
  'todo': '待办',
  'in-progress': '进行中',
  'done': '已完成'
};

const statusColors: Record<TaskStatus, string> = {
  'todo': 'bg-gray-100',
  'in-progress': 'bg-blue-100',
  'done': 'bg-green-100'
};

export default function Home() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [loading, setLoading] = useState(false);
  const [showNewProject, setShowNewProject] = useState(false);
  const [showNewTask, setShowNewTask] = useState<{ boardId: string; status: TaskStatus } | null>(null);
  const [newProjectName, setNewProjectName] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await projectApi.list();
      setProjects(res.data);
    } catch (error) {
      console.error('获取项目失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) return;
    try {
      const res = await projectApi.create({ name: newProjectName });
      setProjects([...projects, res.data]);
      setNewProjectName('');
      setShowNewProject(false);
    } catch (error) {
      console.error('创建项目失败:', error);
    }
  };

  const handleSelectProject = async (project: Project) => {
    setSelectedProject(project);
    try {
      const boardsRes = await boardApi.list(project.id);
      setBoards(boardsRes.data);
      
      // 获取每个看板的任务
      const tasksData: Record<string, Task[]> = {};
      for (const board of boardsRes.data) {
        try {
          const tasksRes = await taskApi.list(board.id);
          tasksData[board.id] = tasksRes.data;
        } catch {
          tasksData[board.id] = [];
        }
      }
      setTasks(tasksData);
    } catch (error) {
      console.error('获取看板失败:', error);
    }
  };

  const handleCreateTask = async () => {
    if (!showNewTask || !newTaskTitle.trim()) return;
    try {
      const res = await taskApi.create(showNewTask.boardId, { 
        title: newTaskTitle
      });
      
      // 创建后更新状态
      if (res.data.status !== showNewTask.status) {
        await taskApi.update(res.data.id, { status: showNewTask.status });
        res.data.status = showNewTask.status;
      }
      setTasks({
        ...tasks,
        [showNewTask.boardId]: [...(tasks[showNewTask.boardId] || []), res.data]
      });
      setNewTaskTitle('');
      setShowNewTask(null);
    } catch (error) {
      console.error('创建任务失败:', error);
    }
  };

  const handleUpdateTaskStatus = async (taskId: string, boardId: string, status: TaskStatus) => {
    try {
      await taskApi.update(taskId, { status });
      setTasks({
        ...tasks,
        [boardId]: tasks[boardId].map(t => t.id === taskId ? { ...t, status } : t)
      });
    } catch (error) {
      console.error('更新任务状态失败:', error);
    }
  };

  const handleDeleteTask = async (taskId: string, boardId: string) => {
    try {
      await taskApi.delete(taskId);
      setTasks({
        ...tasks,
        [boardId]: tasks[boardId].filter(t => t.id !== taskId)
      });
    } catch (error) {
      console.error('删除任务失败:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getTasksByStatus = (boardId: string, status: TaskStatus) => {
    return (tasks[boardId] || []).filter(t => t.status === status);
  };

  // 项目列表视图
  if (!selectedProject) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-bold text-gray-900">📋 Todo App</h1>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-gray-700">👋 欢迎，{user?.name || '用户'}</span>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
                >
                  退出登录
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">我的项目</h2>
            <button
              onClick={() => setShowNewProject(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
            >
              <span>+</span> 新建项目
            </button>
          </div>

          {showNewProject && (
            <div className="mb-6 bg-white p-4 rounded-lg shadow-md">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="输入项目名称"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  autoFocus
                />
                <button
                  onClick={handleCreateProject}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  创建
                </button>
                <button
                  onClick={() => { setShowNewProject(false); setNewProjectName(''); }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">暂无项目，点击上方按钮创建新项目</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => handleSelectProject(project)}
                  className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
                >
                  <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                  <p className="text-gray-500 text-sm mt-2">
                    创建于 {new Date(project.createdAt).toLocaleDateString('zh-CN')}
                  </p>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  // 看板视图
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSelectedProject(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                ← 返回
              </button>
              <h1 className="text-xl font-bold text-gray-900">{selectedProject.name}</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">👋 {user?.name || '用户'}</span>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                退出登录
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-full mx-auto py-6 px-4 sm:px-6 lg:px-8">
        <div className="flex gap-6 overflow-x-auto pb-4">
          {(['todo', 'in-progress', 'done'] as TaskStatus[]).map((status) => (
            <div key={status} className={`flex-shrink-0 w-80 ${statusColors[status]} rounded-lg p-4`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-900">{statusLabels[status]}</h3>
                <span className="text-sm text-gray-600">
                  {boards.reduce((sum, b) => sum + getTasksByStatus(b.id, status).length, 0)}
                </span>
              </div>
              
              <div className="space-y-3 min-h-[200px]">
                {boards.flatMap(board => 
                  getTasksByStatus(board.id, status).map(task => (
                    <div
                      key={task.id}
                      className="bg-white p-3 rounded-lg shadow-sm border border-gray-200"
                    >
                      <p className="text-gray-900 font-medium">{task.title}</p>
                      {task.description && (
                        <p className="text-gray-500 text-sm mt-1">{task.description}</p>
                      )}
                      <div className="flex justify-end gap-2 mt-2">
                        <select
                          value={task.status}
                          onChange={(e) => handleUpdateTaskStatus(task.id, board.id, e.target.value as TaskStatus)}
                          className="text-xs px-2 py-1 border border-gray-300 rounded"
                        >
                          <option value="todo">待办</option>
                          <option value="in-progress">进行中</option>
                          <option value="done">已完成</option>
                        </select>
                        <button
                          onClick={() => handleDeleteTask(task.id, board.id)}
                          className="text-xs text-red-600 hover:text-red-800"
                        >
                          删除
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {showNewTask?.status === status ? (
                <div className="mt-3 bg-white p-3 rounded-lg">
                  <input
                    type="text"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="输入任务标题"
                    className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    autoFocus
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={handleCreateTask}
                      className="flex-1 px-3 py-1 bg-indigo-600 text-white text-sm rounded hover:bg-indigo-700"
                    >
                      添加
                    </button>
                    <button
                      onClick={() => { setShowNewTask(null); setNewTaskTitle(''); }}
                      className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded hover:bg-gray-300"
                    >
                      取消
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowNewTask({ boardId: boards[0]?.id || '', status })}
                  className="mt-3 w-full px-3 py-2 text-gray-600 hover:bg-white hover:text-gray-900 rounded border border-dashed border-gray-400 text-sm"
                >
                  + 添加任务
                </button>
              )}
            </div>
          ))}
        </div>

        {boards.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">暂无看板，系统将自动创建三个状态列</p>
          </div>
        )}
      </main>
    </div>
  );
}