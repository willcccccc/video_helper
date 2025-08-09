import { useState, useEffect } from 'react';
// 引入Tailwind CSS v4样式入口文件
import './app.css';

// 自定义图标组件
const IconTemplate = () => (
  <span className="inline-block w-5 h-5">📋</span>
);

const IconMagic = () => (
  <span className="inline-block w-5 h-5">✨</span>
);

const IconTrash = () => (
  <span className="inline-block w-5 h-5">🗑️</span>
);

const IconEdit = () => (
  <span className="inline-block w-5 h-5">✏️</span>
);

const IconSave = () => (
  <span className="inline-block w-5 h-5">💾</span>
);

const IconSearch = () => (
  <span className="inline-block w-5 h-5">🔍</span>
);

const IconClose = () => (
  <span className="inline-block w-5 h-5">✕</span>
);

const IconInfo = () => (
  <span className="inline-block w-5 h-5">ℹ️</span>
);

const IconCheck = () => (
  <span className="inline-block w-5 h-5">✓</span>
);

const IconAlert = () => (
  <span className="inline-block w-5 h-5">⚠️</span>
);

function App() {
  // manage the state
  const [activeView, setActiveView] = useState('templates');
  const [templates, setTemplates] = useState([]);
  const [newTemplate, setNewTemplate] = useState({ name: '', tags: '' });
  const [editingId, setEditingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [platform, setPlatform] = useState('douyin');
  const [matchKeywords, setMatchKeywords] = useState({
    title: 'title,标题,视频标题,内容标题,作品标题',
    tag: '关键词,标签,hashtag,tag,话题'
  });
  const [copyStatus, setCopyStatus] = useState({ tag: null });
  const [toast, setToast] = useState({ show: false, message: '', type: '' });

  // upload the data from local 
  useEffect(() => {
    const savedTemplates = localStorage.getItem('videoTemplates');
    const savedKeywords = localStorage.getItem('matchKeywords');

    if (savedTemplates) setTemplates(JSON.parse(savedTemplates));
    if (savedKeywords) setMatchKeywords(JSON.parse(savedKeywords));
  }, []);

  // 保存数据到本地存储
  useEffect(() => {
    localStorage.setItem('videoTemplates', JSON.stringify(templates));
    localStorage.setItem('matchKeywords', JSON.stringify(matchKeywords));
  }, [templates, matchKeywords]);

  // 显示提示消息
  const showToastMessage = (message, type = 'info') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000);
  };

  // 标签模板管理相关函数
  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.tags.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSaveTemplate = () => {
    if (!newTemplate.name.trim() || !newTemplate.tags.trim()) {
      return showToastMessage('templare name and tags could not be empty', 'error');
    }

    if (editingId !== null) {
      // 更新现有模板
      setTemplates(templates.map(t => t.id === editingId ? { ...newTemplate, id: editingId } : t));
      showToastMessage('template updated successfully', 'success');
    } else {
      // 添加新模板
      setTemplates([...templates, { ...newTemplate, id: Date.now() }]);
      showToastMessage('template added successfully', 'success');
    }

    // 重置表单
    setNewTemplate({ name: '', tags: '' });
    setEditingId(null);
  };

  const handleEditTemplate = (template) => {
    setNewTemplate(template);
    setEditingId(template.id);
    document.getElementById('template-form').scrollIntoView({ behavior: 'smooth' });
  };

  const handleDeleteTemplate = (id) => {
    if (window.confirm('Are you sure to delete this template?')) {
      setTemplates(templates.filter(t => t.id !== id));
      showToastMessage('template deleted', 'success');
    }
  };
  

  // 复制填充工具相关函数
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopyStatus({ tag: 'copied' });
      showToastMessage('tag has been copied to the clipboard', 'success');
      setTimeout(() => setCopyStatus({ tag: null }), 2000);
    }).catch(() => {
      setCopyStatus({ tag: 'failed' });
      showToastMessage('copy failed, please copy manually', 'error');
      setTimeout(() => setCopyStatus({ tag: null }), 2000);
    });
  };

  const handleSaveKeywords = () => {
    if (!matchKeywords.title.trim() || !matchKeywords.tag.trim()) {
      return showToastMessage('the key word could not be empty', 'error');
    }
    showToastMessage('the key word has been saved', 'success');
  };

const handleAutoFill = () => {
  const selected = templates.find(t => t.id === parseInt(selectedTemplate));
  if (!selected) return showToastMessage('please select your template', 'error');

  // 发送消息给后台脚本，让后台调用 chrome.tabs API
  chrome.runtime.sendMessage(
    {
      action: "fillTags",
      tags: selected.tags,
      keywords: matchKeywords
    },
    (response) => {
      if (response?.success) {
        showToastMessage('autofill succeed', 'success');
      } else {
        showToastMessage('autofill failed: ' + response?.message || 'no matching input box was found', 'error');
      }
    }
  );
};

  return (
    <div className="min-h-screen bg-white flex flex-col md:flex-row">
      {/* left-hand side nav */}
      <aside className="fixed left-0 top-0 h-full w-75 bg-white border-r border-gray-200 overflow-auto flex-shrink-0 shadow-md z-10">
        <div className="p-5 border-gray-100">
          <div className="flex items-center">
            <div className="w-12 h-10 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center mr-3">
              <IconMagic />
            </div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-sky-500 to-yellow-300 bg-clip-text text-transparent">Video Release Assistant</h1>
          </div>
        </div>

        <nav className="p-3 mt-4">
          <button
            onClick={() => setActiveView('templates')}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-left mb-1 transition-all duration-300 ${activeView === 'templates'
                ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 font-medium shadow-sm'
                : 'text-gray-600 hover:bg-gray-50'
              }`}
          >
            <IconTemplate className="mr-3" />
            tag template management
          </button>

          <button
            onClick={() => setActiveView('fill')}
            className={`w-full flex items-center px-4 py-3 rounded-xl text-left transition-all duration-300 ${activeView === 'fill'
                ? 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 font-medium shadow-sm'
                : 'text-gray-600 hover:bg-gray-50'
              }`}
          >
            <IconMagic className="mr-3" />
            copy&fill tool
          </button>
        </nav>

        <div className="absolute bottom-0 w-64 p-4 border-t border-gray-100 text-sm text-gray-500 bg-white">
          <p>© {new Date().getFullYear()} Efficient publishing tool</p>
        </div>
      </aside>

      {/* 主内容区 */}
      <main className="flex-grow overflow-auto px-0 py-6
                        ml-75
                        w-[calc(100%-300px)]
                        mx-auto
                        bg-white">
        <div className="max-w-4xl mx-auto w-full">
          {/* 提示消息 */}
          {toast.show && (
            <div className={`fixed top-6 right-6 px-4 py-3 rounded-lg shadow-lg z-50 flex items-center animate-in fade-in slide-in-from-top-5 duration-300 ${toast.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' :
                toast.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' :
                  'bg-blue-50 text-blue-800 border border-blue-200'
              }`}>
              {toast.type === 'success' && <IconCheck className="mr-2" />}
              {toast.type === 'error' && <IconAlert className="mr-2" />}
              {toast.type === 'info' && <IconInfo className="mr-2" />}
              <span>{toast.message}</span>
            </div>
          )}

          {/* 标签模板管理视图 */}
          {activeView === 'templates' && (
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="px-6 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
                <h2 className="text-2xl font-bold text-gray-800">tag template management</h2>
                <p className="mt-1 text-sm text-gray-500">Create and manage commonly used video tag templates for convenient and quick release</p>
              </div>

              {/* 搜索框 */}
              <div className="px-6 py-5 border-b border-gray-100">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="search for the template name or tag..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                  />
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                    <IconSearch />
                  </span>
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <IconClose />
                    </button>
                  )}
                </div>
              </div>

              {/* 模板表单 */}
              <div id="template-form" className="px-6 py-6 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-5 flex items-center">
                  <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2">
                    {editingId !== null ? <IconEdit /> : <IconTemplate />}
                  </span>
                  {editingId !== null ? 'edit template' : 'add new template'}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">template name</label>
                    <input
                      type="text"
                      value={newTemplate.name}
                      onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                      placeholder="eg: game area"
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <p className="mt-1 text-xs text-gray-500">to distinguish different types of labels</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">tag content</label>
                    <textarea
                      value={newTemplate.tags}
                      onChange={(e) => setNewTemplate({ ...newTemplate, tags: e.target.value })}
                      placeholder="eg: #league of lagends; #arena; #game gide"
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                    />
                    <p className="mt-1 text-xs text-gray-500">Separate multiple labels with semicolons and paste them directly when publishing</p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  {editingId !== null && (
                    <button
                      onClick={() => {
                        setNewTemplate({ name: '', tags: '' });
                        setEditingId(null);
                      }}
                      className="mr-3 px-5 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all"
                    >
                      cancle
                    </button>
                  )}
                  <button
                    onClick={handleSaveTemplate}
                    className="px-5 py-2.5 bg-blue-600 border border-transparent rounded-lg text-sm font-medium text-gray-800 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all flex items-center"
                  >
                    <IconSave className="mr-2" />
                    {editingId !== null ? 'update template' : 'save template'}
                  </button>
                </div>
              </div>

              {/* 模板列表 */}
              <div className="p-6">
                <div className="flex justify-between items-center mb-5">
                  <h3 className="text-lg font-semibold text-gray-800">saved template</h3>
                  <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                    {templates.length > 1
                      ? `has saved ${templates.length} templates`
                      : `has saved ${templates.length} template`}
                  </span>
                </div>

                {filteredTemplates.length === 0 ? (
                  <div className="py-16 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                      <IconTemplate className="text-gray-400 text-2xl" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-1">template wasn't found</h4>
                    <p className="text-gray-500 max-w-md mx-auto">
                      {searchQuery ? 'please research with another keywords' : 'Add your first tag template and start Posting videos efficiently'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {filteredTemplates.map((template) => (
                      <div
                        key={template.id}
                        className="p-5 bg-gray-50 rounded-xl border border-gray-200 hover:border-blue-200 transition-all hover:shadow-md"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium text-gray-900">{template.name}</div>
                            <div className="mt-2 text-sm text-gray-600 break-all">{template.tags}</div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEditTemplate(template)}
                              className="p-2 bg-blue-50 rounded-lg text-blue-600 hover:bg-blue-100 transition-all"
                              title="edit"
                            >
                              <IconEdit />
                            </button>
                            <button
                              onClick={() => handleDeleteTemplate(template.id)}
                              className="p-2 bg-red-50 rounded-lg text-red-600 hover:bg-red-100 transition-all"
                              title="delete"
                            >
                              <IconTrash />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 复制填充工具视图 */}
          {activeView === 'fill' && (
            <div className="bg-white rounded-2xl shadow-md overflow-hidden">
              <div className="px-6 py-6 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100">
                <h2 className="text-2xl font-bold text-gray-800">copy&fill tool</h2>
                <p className="mt-1 text-sm text-gray-500">Quickly copy the template content and fill it into the video publishing page</p>
              </div>

              <div className="p-6">
                {/* 平台选择 */}
                <div className="mb-8">
                  <label className="block text-sm font-medium text-gray-700 mb-3">publishing platform</label>
                  <div className="flex flex-wrap gap-4">
                    <label className="inline-flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2 focus-within:border-transparent focus-within:shadow-md">
                      <input
                        type="radio"
                        name="platform"
                        value="douyin"
                        checked={platform === 'douyin'}
                        onChange={() => setPlatform('douyin')}
                        className="w-5 h-5 text-green-600 focus:ring-green-500 border-gray-300"
                      />
                      <span className="ml-3 text-gray-700">tiktok</span>
                    </label>
                    <label className="inline-flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2 focus-within:border-transparent focus-within:shadow-md">
                      <input
                        type="radio"
                        name="platform"
                        value="bilibili"
                        checked={platform === 'bilibili'}
                        onChange={() => setPlatform('bilibili')}
                        className="w-5 h-5 text-green-600 focus:ring-green-500 border-gray-300"
                      />
                      <span className="ml-3 text-gray-700">bilibili</span>
                    </label>
                    <label className="inline-flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm focus-within:ring-2 focus-within:ring-green-500 focus-within:ring-offset-2 focus-within:border-transparent focus-within:shadow-md">
                      <input
                        type="radio"
                        name="platform"
                        value="other"
                        checked={platform === 'other'}
                        onChange={() => setPlatform('other')}
                        className="w-5 h-5 text-green-600 focus:ring-green-500 border-gray-300"
                      />
                      <span className="ml-3 text-gray-700">other platform</span>
                    </label>
                  </div>
                </div>

                {/* 关键词设置 */}
                <div className="mb-8 p-5 bg-gray-50 rounded-xl border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-2">
                      <IconMagic />
                    </span>
                    matching keyword seetings
                  </h3>
                  <p className="text-sm text-gray-500 mb-5">Set the keywords used to identify the input box of the release page (separated by commas)</p>

                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Title field keywords</label>
                      <input
                        type="text"
                        value={matchKeywords.title}
                        onChange={(e) => setMatchKeywords({ ...matchKeywords, title: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                      />
                      <p className="mt-1 text-xs text-gray-500">eg: title, video title, content title</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tag field keywords</label>
                      <input
                        type="text"
                        value={matchKeywords.tag}
                        onChange={(e) => setMatchKeywords({ ...matchKeywords, tag: e.target.value })}
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                      />
                      <p className="mt-1 text-xs text-gray-500">eg: keywords,label,hashtag</p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={handleSaveKeywords}
                        className="px-5 py-2.5 bg-green-600 text-gray-800 rounded-lg hover:bg-green-700 transition-all text-sm flex items-center"
                      >
                        <IconSave className="mr-2" />
                        save seetings
                      </button>
                    </div>
                  </div>
                </div>

                {/* 模板选择与复制 */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                    <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2">
                      <IconTemplate />
                    </span>
                    select&copy template
                  </h3>

                  {templates.length === 0 ? (
                    <div className="py-16 text-center">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                        <IconTemplate className="text-gray-400 text-2xl" />
                      </div>
                      <h4 className="text-lg font-medium text-gray-900 mb-3">no label template available</h4>
                      <p className="text-gray-500 mb-6 max-w-md mx-auto">add a template first on the tag template management page</p>
                      <button
                        onClick={() => setActiveView('templates')}
                        className="px-5 py-2.5 bg-blue-600 text-black rounded-lg hover:bg-blue-700 transition-all"
                      >
                        add a template
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="mb-5">
                        <label className="block text-sm font-medium text-gray-700 mb-1">select tag template</label>
                        <select
                          value={selectedTemplate || ''}
                          onChange={(e) => setSelectedTemplate(e.target.value)}
                          className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        >
                          <option value="">-- please select a template --</option>
                          {templates.map((template) => (
                            <option key={template.id} value={template.id}>{template.name}</option>
                          ))}
                        </select>
                      </div>

                      {selectedTemplate && (
                        <div className="p-5 bg-gray-50 rounded-xl border border-gray-200">
                          <h4 className="font-medium text-gray-800 mb-4">
                            {templates.find(t => t.id === parseInt(selectedTemplate))?.name}
                          </h4>

                          <div className="mb-5">
                            <label className="block text-sm font-medium text-gray-700 mb-2">tag conponent</label>
                            <div className="p-4 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 min-h-[100px] break-all shadow-sm">
                              {templates.find(t => t.id === parseInt(selectedTemplate))?.tags}
                            </div>
                          </div>

                          <div className="flex justify-end space-x-3">

                            <button
                              onClick={handleAutoFill}
                              className="px-5 py-2.5 text-black rounded-lg transition-all text-sm flex items-center"
                            >
                              <IconMagic className="mr-2" />
                              autofill to the current website
                            </button>

                            <button
                              onClick={() => copyToClipboard(
                                templates.find(t => t.id === parseInt(selectedTemplate))?.tags || ''
                              )}
                              className="px-5 py-2.5 text-black rounded-lg transition-all text-sm flex items-center"
                            >
                              <IconTemplate className="mr-2" />
                              Copy the label to the clipboard
                              {copyStatus.tag === 'copied' && <IconCheck className="ml-2" />}
                              {copyStatus.tag === 'failed' && <IconAlert className="ml-2" />}
                            </button>
                          </div>

                          <div className="mt-4 text-sm text-gray-600 bg-blue-50 p-3 rounded-lg border border-blue-100">
                            <p className="flex items-start">
                              <IconInfo className="text-blue-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span>hint: after copying, go to the release page and find the input box that includes「{matchKeywords.tag.split(',')[0]}」</span>
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
