// CHANGED: URL được nới lỏng để khớp với mọi trang labs.google
const LABS_URL = "https://labs.google/";

// Hàm cập nhật trạng thái icon (action)
async function updateActionState(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    // CHANGED: Kiểm tra xem URL có bắt đầu bằng labs.google nói chung không
    if (tab.url && tab.url.startsWith(LABS_URL)) {
      await chrome.action.enable(tabId);
    } else {
      await chrome.action.disable(tabId);
    }
  } catch (error) {
    // Bỏ qua lỗi với các tab không thể truy cập (ví dụ: chrome://extensions)
  }
}

// Lắng nghe khi người dùng chuyển tab
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  await updateActionState(activeInfo.tabId);
});

// Lắng nghe khi tab cập nhật URL
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Chỉ cần cập nhật khi URL thay đổi để tối ưu
  if (changeInfo.url) {
    await updateActionState(tabId);
  }
});

// Mở side panel khi nhấn vào icon
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ windowId: tab.windowId });
});

// Lắng nghe yêu cầu mở trang cài đặt từ sidepanel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'openDownloadsSettings') {
    chrome.tabs.create({ url: 'chrome://settings/downloads' });
  }
});