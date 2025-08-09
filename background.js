chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error("侧边栏配置失败:", error));
  
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "fillTags") {
    // 获取当前活动标签页
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      // 检查标签页是否存在
      if (!tabs[0]) {
        sendResponse({ success: false, message: "未找到活跃标签页" });
        return;
      }

      // 向当前页面注入脚本执行填充操作
      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        // 将所有逻辑包含在注入的函数内（关键修复）
        func: (tags, keywords) => {
          // 辅助函数：放在注入的func内部，确保能被访问
          function findMatchingInput(keywords) {
            // 检查所有label元素
            const labels = document.getElementsByTagName('label');
            for (let label of labels) {
              const labelText = label.textContent.toLowerCase();
              if (keywords.some(keyword => labelText.includes(keyword))) {
                const inputId = label.getAttribute('for');
                if (inputId) {
                  const input = document.getElementById(inputId);
                  if (input) return input;
                }
              }
            }
            
            // 检查所有输入框的placeholder和name属性
            const inputs = document.querySelectorAll('input[type="text"], textarea');
            for (let input of inputs) {
              const placeholder = (input.placeholder || '').toLowerCase();
              const name = (input.name || '').toLowerCase();
              
              if (keywords.some(keyword => 
                placeholder.includes(keyword) || name.includes(keyword)
              )) {
                return input;
              }
            }
            
            return null;
          }

          try {
            // 分割关键字为数组（增加空值过滤）
            const titleKeywords = keywords.title.split(',')
              .map(k => k.trim().toLowerCase())
              .filter(k => k); // 过滤空字符串
              
            const tagKeywords = keywords.tag.split(',')
              .map(k => k.trim().toLowerCase())
              .filter(k => k);
            
            // 查找输入框（现在能正确调用findMatchingInput了）
            const titleInput = findMatchingInput(titleKeywords);
            const tagInput = findMatchingInput(tagKeywords);
            
            if (!titleInput && !tagInput) {
              return { success: false, message: "未找到匹配的输入框" };
            }
            
            // 填充内容
            if (tagInput) {
              tagInput.value = tags;
              // 触发多种事件确保页面识别变化
              ['input', 'change', 'blur'].forEach(event => {
                tagInput.dispatchEvent(new Event(event, { bubbles: true }));
              });
            }
            
            return { success: true };
          } catch (error) {
            return { success: false, message: error.message };
          }
        },
        args: [request.tags, request.keywords]
      }, (results) => {
        // 捕获注入失败的隐藏错误
        if (chrome.runtime.lastError) {
          console.error('脚本注入失败:', chrome.runtime.lastError);
          sendResponse({ success: false, message: "权限不足或页面不支持" });
          return;
        }

        if (results && results[0]) {
          sendResponse(results[0].result);
        } else {
          sendResponse({ success: false, message: "脚本执行失败" });
        }
      });
    });
    
    // 保持消息通道开放
    return true;
  }
});
