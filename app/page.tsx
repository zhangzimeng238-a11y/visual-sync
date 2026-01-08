"use client";

import React, { useState } from 'react';
import { 
  Layout, Bell, Search, Plus, MessageSquare, 
  CheckCircle2, AlertCircle, Eye, Printer, Share2, X 
} from 'lucide-react';

// --- 类型定义 (基于 PRD 第2、3部分) ---

type Status = 'draft' | 'review' | 'final' | 'published';
type Category = 'merch' | 'roadshow' | 'program' | 'promo';

interface Comment {
  id: number;
  x: number;
  y: number;
  text: string;
  author: string;
}

interface Task {
  id: string;
  title: string;
  category: Category;
  status: Status;
  version: string;
  lastUpdated: string;
  imageUrl: string;
  author: string;
  comments: Comment[];
  channels: {
    wechat: boolean;
    poster: boolean;
    redbook: boolean;
    print: boolean;
  };
}

// --- 模拟数据 (基于 PRD 第5部分 业务流程) ---

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: '帆布袋设计',
    category: 'merch',
    status: 'draft', // 对应场景一：滞后预警
    version: 'v1.0',
    lastUpdated: '3天前',
    imageUrl: 'https://placehold.co/400x400/FFE4E1/333?text=Canvas+Bag',
    author: '周边组-小王',
    comments: [],
    channels: { wechat: false, poster: false, redbook: false, print: false }
  },
  {
    id: '2',
    title: '桁架',
    category: 'roadshow',
    status: 'review',
    version: 'v2.1',
    lastUpdated: '2小时前',
    imageUrl: 'https://placehold.co/300x600/E0F7FA/333?text=Roll+Up',
    author: '路演组-张三',
    comments: [{ id: 1, x: 50, y: 30, text: 'Logo字体需加大', author: '导演' }],
    channels: { wechat: false, poster: true, redbook: false, print: false }
  },
  {
    id: '3',
    title: '主视觉海报',
    category: 'promo',
    status: 'final', // 对应场景二：跨校区同步
    version: 'v3.0',
    lastUpdated: '10分钟前',
    imageUrl: 'https://placehold.co/400x600/E8F5E9/333?text=Main+Poster+v3',
    author: '四平视觉组',
    comments: [],
    channels: { wechat: true, poster: true, redbook: true, print: true }
  }
];

const CATEGORIES: { key: Category; label: string }[] = [
  { key: 'merch', label: '周边产品组' },
  { key: 'roadshow', label: '路演活动策划' },
  { key: 'program', label: '节目可视化' },
  { key: 'promo', label: '跨校区宣传物料' },
];

// --- 组件部分 ---

export default function VisualSyncDashboard() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // 获取状态颜色
  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'draft': return 'bg-red-100 text-red-700 border-red-200'; // 滞后/设计中
      case 'review': return 'bg-yellow-100 text-yellow-700 border-yellow-200'; // 修改中
      case 'final': return 'bg-green-100 text-green-700 border-green-200'; // 已定稿
      case 'published': return 'bg-purple-100 text-purple-700 border-purple-200'; // 已发布
      default: return 'bg-gray-100';
    }
  };

  const getStatusLabel = (status: Status) => {
    const map = { draft: '设计中', review: '修改中', final: '已定稿', published: '已发布' };
    return map[status];
  };

  // 处理图片点击添加批注 (PRD 4.2 核心功能)
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedTask) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const newComment: Comment = {
      id: Date.now(),
      x, y,
      text: '新批注：请调整此处细节',
      author: '我'
    };

    const updatedTask = {
      ...selectedTask,
      comments: [...selectedTask.comments, newComment]
    };
    
    setSelectedTask(updatedTask);
    setTasks(tasks.map(t => t.id === updatedTask.id ? updatedTask : t));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-slate-800">
      {/* --- 顶部导航栏 (PRD 4.1) --- */}
      <header className="bg-white border-b h-16 flex items-center justify-between px-6 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <Layout size={20} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">视觉协同</h1>
            <p className="text-xs text-gray-500">同济大学第41届“枫林节”迎新晚会</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* 全局进度条 */}
          <div className="flex flex-col w-48">
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-gray-600">整体完成率</span>
              <span className="font-bold text-blue-600">80%</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-600 w-[80%] rounded-full"></div>
            </div>
          </div>
          
          {/* 成员头像堆叠 */}
          <div className="flex -space-x-2">
            {[1,2,3,4].map(i => (
              <div key={i} className="w-8 h-8 rounded-full bg-gray-300 border-2 border-white flex items-center justify-center text-xs text-gray-600">
                U{i}
              </div>
            ))}
          </div>
          
          <button className="relative p-2 hover:bg-gray-100 rounded-full">
            <Bell size={20} className="text-gray-600" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
        </div>
      </header>

      {/* --- 主视窗：分组看板 (PRD 4.1 核心视图) --- */}
      <main className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 min-w-max h-full">
          {CATEGORIES.map(category => (
            <div key={category.key} className="w-80 flex flex-col bg-gray-100/50 rounded-xl p-4 border border-gray-200 h-full">
              {/* 泳道标题 */}
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-gray-700">{category.label}</h2>
                <span className="bg-gray-200 text-gray-600 text-xs px-2 py-1 rounded-full">
                  {tasks.filter(t => t.category === category.key).length}
                </span>
              </div>

              {/* 卡片列表 */}
              <div className="flex-1 space-y-4 overflow-y-auto pr-2">
                {tasks.filter(t => t.category === category.key).map(task => (
                  <div 
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`bg-white rounded-lg shadow-sm border p-3 cursor-pointer hover:shadow-md transition-all group
                      ${task.status === 'draft' && parseInt(task.lastUpdated) > 2 ? 'ring-2 ring-red-400 animate-pulse' : ''} 
                    `} // 对应场景一：滞后预警红色呼吸光效
                  >
                    {/* 卡片封面 */}
                    <div className="relative aspect-[4/3] bg-gray-100 rounded-md overflow-hidden mb-3">
                      <img src={task.imageUrl} alt={task.title} className="w-full h-full object-cover" />
                      <div className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusColor(task.status)}`}>
                        {getStatusLabel(task.status)}
                      </div>
                    </div>
                    
                    {/* 卡片信息 */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-sm text-gray-800">{task.title}</h3>
                        <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500">{task.version}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-gray-400">
                        <span>{task.author}</span>
                        <span>{task.lastUpdated}</span>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* 新增按钮 */}
                <button className="w-full py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors flex items-center justify-center gap-2 text-sm">
                  <Plus size={16} /> 新建任务
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* --- 详情页弹窗 (PRD 4.2 & 4.3) --- */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-6xl h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
            
            {/* 左侧：可视化编辑区 (PRD 4.2) */}
            <div className="flex-1 bg-gray-100 flex flex-col relative">
              <div className="p-4 flex justify-between items-center bg-white border-b">
                <h2 className="font-bold text-lg">{selectedTask.title} <span className="text-gray-400 font-normal ml-2">{selectedTask.version}</span></h2>
                <div className="flex gap-2">
                   {/* 版本对比按钮 */}
                  <button className="px-3 py-1.5 text-xs font-medium border rounded hover:bg-gray-50">版本对比</button>
                  <button onClick={() => setSelectedTask(null)} className="p-2 hover:bg-gray-100 rounded-full"><X size={20}/></button>
                </div>
              </div>

              {/* 画布区域 */}
              <div className="flex-1 flex items-center justify-center overflow-auto p-8 relative group cursor-crosshair" onClick={handleImageClick}>
                <div className="relative shadow-lg">
                  <img src={selectedTask.imageUrl} alt="Design" className="max-h-[70vh] object-contain" />
                  
                  {/* 渲染批注点 */}
                  {selectedTask.comments.map(comment => (
                    <div 
                      key={comment.id}
                      className="absolute w-6 h-6 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg transform -translate-x-1/2 -translate-y-1/2 hover:scale-110 transition-transform cursor-pointer"
                      style={{ left: `${comment.x}%`, top: `${comment.y}%` }}
                      title={`${comment.author}: ${comment.text}`}
                    >
                      {selectedTask.comments.indexOf(comment) + 1}
                    </div>
                  ))}
                </div>
                {/* 提示文案 */}
                <div className="absolute bottom-4 bg-black/50 text-white px-3 py-1 rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  点击图片任意位置添加批注
                </div>
              </div>

              {/* 底部操作栏 */}
              <div className="p-4 bg-white border-t flex justify-between items-center">
                <div className="flex -space-x-2">
                   {/* 参与者头像 */}
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs">U1</div>
                </div>
                <div className="flex gap-3">
                  <button className="px-4 py-2 text-sm text-red-600 font-medium hover:bg-red-50 rounded">驳回修改</button>
                  <button className="px-4 py-2 text-sm bg-blue-600 text-white font-medium hover:bg-blue-700 rounded shadow-sm flex items-center gap-2">
                    <CheckCircle2 size={16} /> 通过定稿
                  </button>
                </div>
              </div>
            </div>

            {/* 右侧：侧边栏 & 落地检查表 (PRD 4.3) */}
            <div className="w-full md:w-96 bg-white border-l flex flex-col">
              {/* Tab切换 */}
              <div className="flex border-b">
                <button className="flex-1 py-3 text-sm font-medium border-b-2 border-blue-600 text-blue-600">批注 ({selectedTask.comments.length})</button>
                <button className="flex-1 py-3 text-sm font-medium text-gray-500 hover:text-gray-700">落地检查表</button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-6">
                
                {/* 批注列表 */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">最新反馈</h3>
                  {selectedTask.comments.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">暂无批注，点击图片添加</div>
                  ) : (
                    selectedTask.comments.map((c, i) => (
                      <div key={c.id} className="flex gap-3 text-sm group">
                        <div className="w-5 h-5 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </div>
                        <div>
                          <p className="text-gray-800">{c.text}</p>
                          <p className="text-xs text-gray-400 mt-1">{c.author} · 刚刚</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <hr className="border-gray-100" />

                {/* 落地检查表 (PRD 4.3 核心亮点) */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
                      <Share2 size={14} /> 全渠道发布矩阵
                    </h3>
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">触达率模拟: 65%</span>
                  </div>

                  {/* 线上渠道 */}
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 font-medium">线上渠道 (自动检测尺寸)</p>
                    <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input type="checkbox" checked={selectedTask.channels.wechat} readOnly className="w-4 h-4 text-blue-600 rounded" />
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">微信推文插图</span>
                          <span className="text-[10px] text-green-600 bg-green-50 px-1 rounded">合规</span>
                        </div>
                        <p className="text-xs text-gray-400">900x383px</p>
                      </div>
                    </label>
                    <label className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                      <input type="checkbox" checked={selectedTask.channels.redbook} readOnly className="w-4 h-4 text-blue-600 rounded" />
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">头图</span>
                        </div>
                        <p className="text-xs text-gray-400">3:4 比例</p>
                      </div>
                    </label>
                  </div>

                  {/* 线下渠道 */}
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 font-medium flex items-center gap-1"><Printer size={10}/> 线下渠道 (印刷状态)</p>
                    <label className="flex items-center gap-3 p-3 border rounded-lg bg-gray-50/50">
                      <input type="checkbox" checked={selectedTask.channels.print} readOnly className="w-4 h-4 text-blue-600 rounded" />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-600">路演易拉宝</span>
                          <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded">未导出</span>
                        </div>
                        <p className="text-xs text-red-400 mt-1 flex items-center gap-1">
                          <AlertCircle size={10}/> 缺少出血位
                        </p>
                      </div>
                    </label>
                  </div>

                </div>
              </div>
              
              {/* 导出报告按钮 (PRD 第7点) */}
              <div className="p-4 bg-gray-50 border-t">
                <button className="w-full py-2 bg-white border shadow-sm rounded text-sm text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-colors">
                  下载印刷级 PDF (嘉定校区同步)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
//触发部署