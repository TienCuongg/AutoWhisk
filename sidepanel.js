// === KHAI BÁO BIẾN TOÀN CỤC ===
let isRunning = false;
let isPaused = false;
let stopRequested = false;
let waitingForConfirmation = false;
let promptList = [];
let failedPromptsList = [];
let currentIndex = 0;
let pollingInterval = null; 
let globalNextImageIndex = 1; 
let whiskTabId = null;
let currentLang = 'vi';
// let wasAutoDownloadChecked = true; // BIẾN NÀY KHÔNG CẦN NỮA

// UI Elements
let promptsTextarea, uploadPromptButton, fileInput, mainActionButton, stopButton,
    progressBar, liveStatus, logDisplay, failedPromptsDisplay, copyFailedButton, failedSummary,
    settingsReminderModal, hideReminderCheckbox, modalContinueButton, modalSettingsButton, modalSettingsCloseButton,
    mainInterface, wrongPageInterface, autoDownloadCheckbox, startFromInput, languageSelector,
    repeatCountInput, minWaitTimeInput, maxWaitTimeInput, superFastModeCheckbox, superFastTimeInput,
    startNewProjectButton, startCurrentProjectButton,
    logic2WarningModal, modalLogic2ContinueButton, modalLogic2ChangeModeButton, modalLogic2CloseButton;

// === BẢN DỊCH NGÔN NGỮ ===
const translations = {
    vi: {
        tab_automation: "Automation",
        tab_settings: "Cài đặt", 
        tab_log: "Log",
        start_new_project: "🚀 Tạo Project Mới",
        start_current_project: "➡️ Chạy trên Project này",
        log_start_current_page: "Bắt đầu trên project hiện tại.", // THAY ĐỔI: Bỏ phần chú thích tải ảnh
        modal_logic2_warning_content: "Chế độ này <b>không hỗ trợ</b> tự động tải ảnh. Tính năng tải ảnh chỉ hoạt động với chế độ 'Tạo Project Mới'.<br><br>Bạn có muốn tiếp tục không?",
        modal_change_mode_button: "Thay đổi chế độ",
        modal_close_button_title: "Đóng",
        
        subheader_super_fast_settings: "Cài đặt Chế độ Siêu nhanh",
        super_fast_mode_label: "Bật chế độ siêu nhanh:",
        super_fast_mode_hint: "(Tắt tự động tải ảnh)", // Vẫn giữ để không lỗi, nhưng đã bị ẩn
        super_fast_time_label: "Thời gian chờ (giây):",
        super_fast_time_hint: "(Tắt thời gian chờ ngẫu nhiên)",
        subheader_normal_mode_settings: "Cài đặt Chế độ Thường",
        
        log_wait_generation: "Chờ Whisk tạo ảnh...",
        log_generation_timeout: "Whisk mất quá nhiều thời gian để tạo ảnh.",
        log_imported: "Đã nhập {count} prompts từ file: {fileName}",
        wait_time_label: "Thời gian chờ ngẫu nhiên (giây):",
        language_label: "Ngôn ngữ (Language):",
        repeat_count_label: "Thực thi mỗi prompt:",
        unit_times: "lần",
        unit_number: "số",
        subheader_general_settings: "Cài đặt Chung",
        to_label: "đến",
        log_processing: "Đang xử lý prompt {index}/{total} (Lần {repeat}/{maxRepeat})...",
        status_processing: "Đang xử lý prompt {index}/{total} (Lần {repeat}/{maxRepeat})...",
        wrong_page_message: "Tool chỉ chạy trên trang Whisk.<br>Bạn đang không ở đúng trang làm việc.",
        go_to_whisk: "Chuyển đến Whisk",
        donate_title: "Mời tác giả một ly cà phê!",
        buy_me_a_coffee: "Mời tôi ly cà phê",
        prompt_list: "📝 Danh sách prompt",
        import_from_file: "Nhập từ file (.txt)",
        prompt_placeholder: "Mỗi prompt một dòng...",
        important_note_title: "Lưu ý quan trọng:",
        important_note_content: "- Luôn mở <b>Tab Whisk và bảng điều khiển</b> trong suốt quá trình chạy.<br>- Chạy trong <b>một cửa sổ trình duyệt riêng</b> sẽ ổn định hơn.<br>", // THAY ĐỔI: Bỏ phần chú thích tải ảnh
        start_button: "▶️ Bắt đầu",
        start_button_title: "Bắt đầu",
        stop_button: "⏹️ Dừng",
        stop_button_title: "Dừng",
        status_ready: "Sẵn sàng",
        settings_title: "⚙️ Cài đặt",
        start_from_label: "Bắt đầu từ prompt:",
        auto_download_label: "Tự động tải ảnh:",
        log_title: "📄 Log chi tiết",
        failed_prompts_summary: "⚠️ Prompt lỗi ({count})",
        copy_failed_button: "Sao chép các prompt lỗi",
        modal_tip_title: "Mẹo:",
        modal_tip_content: 'Để tool tải ảnh mượt mà nhất, bạn nên vào cài đặt trình duyệt và <b>tắt tùy chọn "Hỏi vị trí lưu..."</b>.',
        modal_hide_reminder: "Không hiển thị lại",
        modal_continue_button: "Tiếp tục",
        modal_settings_button: "Đến cài đặt",
        continue_button: "▶️ Tiếp tục",
        continue_button_title: "Tiếp tục",
        pause_button: "⏸️ Tạm dừng",
        pause_button_title: "Tạm dừng",
        status_paused: "Đã tạm dừng ở prompt {index}",
        log_paused: "Đã tạm dừng!",
        log_resumed: "Tiếp tục chạy...",
        status_error_wait: "Lỗi prompt {index}, chờ ngẫu nhiên...",
        status_no_prompts: "Vui lòng nhập prompt",
        status_preparing: "Đang chuẩn bị môi trường...",
        status_creating_project: "Đang tạo project mới trên Whisk...",
        status_waiting_confirmation: "Project đã được tạo! Vui lòng kiểm tra và xác nhận để tiếp tục.",
        confirm_button: "✅ Xác nhận & Tiếp tục",
        confirm_button_title: "Xác nhận project đã tạo và bắt đầu chạy automation",
        log_session_ready: "SẴN SÀNG BẮT ĐẦU PHIÊN MỚI.",
        status_invalid_start_pos: "Vị trí bắt đầu ({start}) lớn hơn tổng số prompt ({total}).",
        status_start_error: "Lỗi khi bắt đầu: {error}",
        reset_error: "Dừng do lỗi khởi tạo.",
        log_stop_request: "Yêu cầu dừng...",
        log_prompt_completed: "Hoàn tất các lần lặp của prompt {index}.",
        log_downloaded: "Đã tải ảnh ({index}).",
        log_image_found: "Đã tìm thấy ảnh ({index}), bỏ qua tải.",
        status_copy_success: "Đã sao chép các prompt lỗi",
        status_copy_fail: "Sao chép thất bại",
        reset_user_stop: "Đã dừng bởi người dùng!",
        reset_completed: "✅ ĐÃ HOÀN THÀNH!",
        log_critical_error: "Lỗi nghiêm trọng: Mất ID của tab làm việc.",
        log_scripting_error: "Lỗi scripting: {error}",
        log_generation_timeout_for_prompt: "Hết thời gian chờ ảnh của prompt {index}.",
        error_no_prompt_input_or_button: "Lỗi: Không tìm thấy ô nhập prompt hoặc nút tạo.",
        error_critical_stopping: "Lỗi nghiêm trọng, đang dừng.",
        error_tab_closed: "LỖI: Tab làm việc đã bị đóng!"
    },
    en: {
        tab_automation: "Automation",
        tab_settings: "Settings", 
        tab_log: "Log",
        start_new_project: "🚀 Create New Project",
        start_current_project: "➡️ Run on This Project",
        log_start_current_page: "Starting on the current project.", // CHANGED: Remove download note
        modal_logic2_warning_content: "This mode <b>does not support</b> auto-download. The download feature only works with the 'Create New Project' mode.<br><br>Do you wish to continue?",
        modal_change_mode_button: "Change Mode",
        modal_close_button_title: "Close",

        subheader_super_fast_settings: "Super-Fast Mode Settings",
        super_fast_mode_label: "Enable Super-Fast Mode:",
        super_fast_mode_hint: "(Disables auto image download)", // Kept for no error, but hidden
        super_fast_time_label: "Wait Time (s):",
        super_fast_time_hint: "(Disables random wait)",
        subheader_normal_mode_settings: "Normal Mode Settings",
        
        log_wait_generation: "Waiting for Whisk to generate images...",
        log_generation_timeout: "Whisk took too long to generate images.",
        log_imported: "Imported {count} prompts from file: {fileName}",
        wait_time_label: "Random wait time (s):",
        language_label: "Language:",
        repeat_count_label: "Runs per prompt:",
        unit_times: "times",
        unit_number: "number",
        subheader_general_settings: "General Settings",
        to_label: "to",
        log_processing: "Processing prompt {index}/{total} (Rep {repeat}/{maxRepeat})...",
        status_processing: "Processing prompt {index}/{total} (Rep {repeat}/{maxRepeat})...",
        wrong_page_message: "This tool only runs on the Whisk page.<br>You are on the wrong page.",
        go_to_whisk: "Go to Whisk",
        donate_title: "Buy the author a coffee!",
        buy_me_a_coffee: "Buy Me a Coffee",
        prompt_list: "📝 Prompt List",
        import_from_file: "Import from file (.txt)",
        prompt_placeholder: "One prompt per line...",
        important_note_title: "Important Notes:",
        important_note_content: "- Always keep the <b>Whisk Tab and this panel open</b> during the process.<br>- Running in a <b>separate browser window</b> is more stable.<br>", // CHANGED: Remove download note
        start_button: "▶️ Start",
        start_button_title: "Start",
        stop_button: "⏹️ Stop",
        stop_button_title: "Stop",
        status_ready: "Ready",
        settings_title: "⚙️ Settings",
        start_from_label: "Start from prompt:",
        auto_download_label: "Auto-download images:",
        log_title: "📄 Detailed Log",
        failed_prompts_summary: "⚠️ Failed Prompts ({count})",
        copy_failed_button: "Copy Failed Prompts",
        modal_tip_title: "Tip:",
        modal_tip_content: 'For the smoothest download experience, go to your browser settings and <b>disable the "Ask where to save..."</b> option.',
        modal_hide_reminder: "Don't show this again",
        modal_continue_button: "Continue",
        modal_settings_button: "Go to Settings",
        continue_button: "▶️ Resume",
        continue_button_title: "Resume",
        pause_button: "⏸️ Pause",
        pause_button_title: "Pause",
        status_paused: "Paused at prompt {index}",
        log_paused: "Paused!",
        log_resumed: "Resuming...",
        status_error_wait: "Prompt {index} failed, waiting randomly...",
            status_no_prompts: "Please enter prompts",
        status_preparing: "Preparing environment...",
        status_creating_project: "Creating new project on Whisk...",
        status_waiting_confirmation: "Project created! Please check and confirm to continue.",
        confirm_button: "✅ Confirm & Continue",
        confirm_button_title: "Confirm project created and start automation",
        log_session_ready: "READY TO START NEW SESSION.",
        status_invalid_start_pos: "Start position ({start}) is greater than the total number of prompts ({total}).",
        status_start_error: "Error starting: {error}",
        reset_error: "Stopped due to initialization error.",
        log_stop_request: "Stop requested...",
        log_prompt_completed: "Completed all repetitions for prompt {index}.",
        log_downloaded: "Downloaded image ({index}).",
        log_image_found: "Image ({index}) found, skipping download.",
        status_copy_success: "Copied failed prompts",
        status_copy_fail: "Failed to copy",
        reset_user_stop: "Stopped by user!",
        reset_completed: "✅ ALL DONE!",
        log_critical_error: "Critical Error: Lost the working tab ID.",
        log_scripting_error: "Scripting error: {error}",
        log_generation_timeout_for_prompt: "Timeout waiting for images of prompt {index}.",
        error_no_prompt_input_or_button: "Error: Could not find prompt input or generate button.",
        error_critical_stopping: "Critical error, stopping.",
        error_tab_closed: "ERROR: The working tab was closed!"
    }
};

// === HÀM CHÍNH ===
document.addEventListener('DOMContentLoaded', () => {
    initializeTool();
    updateInterfaceVisibility();
    chrome.tabs.onActivated.addListener(updateInterfaceVisibility);
    chrome.tabs.onUpdated.addListener(updateInterfaceVisibility);
});

function initializeTool() {
    mainInterface = document.getElementById('main-interface');
    wrongPageInterface = document.getElementById('wrong-page-interface');
    promptsTextarea = document.getElementById('prompts');
    uploadPromptButton = document.getElementById('uploadPromptButton');
    fileInput = document.getElementById('fileInput');
    mainActionButton = document.getElementById('mainActionButton');
    stopButton = document.getElementById('stopButton');
    progressBar = document.getElementById('progressBar');
    liveStatus = document.getElementById('liveStatus');
    logDisplay = document.getElementById('logDisplay');
    failedPromptsDisplay = document.getElementById('failedPromptsDisplay');
    copyFailedButton = document.getElementById('copyFailedButton');
    failedSummary = document.getElementById('failedSummary');
    autoDownloadCheckbox = document.getElementById('autoDownloadCheckbox');
    settingsReminderModal = document.getElementById('settings-reminder-modal');
    hideReminderCheckbox = document.getElementById('hide-reminder-checkbox');
    modalContinueButton = document.getElementById('modalContinueButton');
    modalSettingsButton = document.getElementById('modalSettingsButton');
    modalSettingsCloseButton = document.getElementById('modalSettingsCloseButton');
    navigateToWhiskButton = document.getElementById('navigateToWhiskButton');
    startFromInput = document.getElementById('startFromInput');
    languageSelector = document.getElementById('languageSelector');
    repeatCountInput = document.getElementById('repeatCountInput');
    minWaitTimeInput = document.getElementById('minWaitTime');
    maxWaitTimeInput = document.getElementById('maxWaitTime');
    superFastModeCheckbox = document.getElementById('superFastModeCheckbox');
    superFastTimeInput = document.getElementById('superFastTimeInput');
    startNewProjectButton = document.getElementById('startNewProjectButton');
    startCurrentProjectButton = document.getElementById('startCurrentProjectButton');
    logic2WarningModal = document.getElementById('logic2-warning-modal');
    modalLogic2ContinueButton = document.getElementById('modalLogic2ContinueButton');
    modalLogic2ChangeModeButton = document.getElementById('modalLogic2ChangeModeButton');
    modalLogic2CloseButton = document.getElementById('modalLogic2CloseButton');
    
    // === THAY ĐỔI: Luôn tắt tính năng tải ảnh ===
    autoDownloadCheckbox.checked = false;

    loadSettings();
    attachEventListeners();
}

function loadSettings() {
    // === THAY ĐỔI: Xóa 'autoDownload' và 'wasAutoDownloadChecked' khỏi logic load ===
    chrome.storage.local.get(['prompts', 'minWaitTime', 'maxWaitTime', 'startFrom', 'language', 'repeatCount', 'superFastMode', 'superFastTime'], (result) => { 
        if (result.prompts) promptsTextarea.value = result.prompts;
        minWaitTimeInput.value = result.minWaitTime || 5;
        maxWaitTimeInput.value = result.maxWaitTime || 15;
        autoDownloadCheckbox.checked = false; // Luôn tắt
        
        if (result.startFrom) startFromInput.value = result.startFrom;
        if (result.repeatCount) repeatCountInput.value = Math.max(1, parseInt(result.repeatCount, 10));
        
        superFastModeCheckbox.checked = result.superFastMode === true; 
        superFastTimeInput.value = result.superFastTime || 5;
        
        toggleSuperFastModeUI(superFastModeCheckbox.checked);

        const lang = result.language || 'vi';
        languageSelector.value = lang;
        setLanguage(lang);
    });
    updateMainButton();
}

function toggleSuperFastModeUI(isFastMode) {
    if (!isRunning) {
        minWaitTimeInput.disabled = isFastMode;
        maxWaitTimeInput.disabled = isFastMode;
        // autoDownloadCheckbox.disabled = isFastMode; // THAY ĐỔI: Xóa dòng này
        superFastTimeInput.disabled = !isFastMode;
    }
}

function attachEventListeners() {
    promptsTextarea.addEventListener('input', () => { chrome.storage.local.set({ prompts: promptsTextarea.value }); });
    
    const minWait = 5;
    minWaitTimeInput.addEventListener('input', () => {
        let minVal = parseInt(minWaitTimeInput.value, 10);
        let maxVal = parseInt(maxWaitTimeInput.value, 10);
        if (minVal < minWait) minVal = minWait;
        if (minVal > maxVal) maxWaitTimeInput.value = minVal;
        minWaitTimeInput.value = minVal;
        chrome.storage.local.set({ minWaitTime: minWaitTimeInput.value, maxWaitTime: maxWaitTimeInput.value });
    });

    maxWaitTimeInput.addEventListener('input', () => {
        let minVal = parseInt(minWaitTimeInput.value, 10);
        let maxVal = parseInt(maxWaitTimeInput.value, 10);
        if (maxVal < minWait) maxVal = minWait;
        if (maxVal < minVal) minWaitTimeInput.value = maxVal;
        maxWaitTimeInput.value = maxVal;
        chrome.storage.local.set({ minWaitTime: minWaitTimeInput.value, maxWaitTime: maxWaitTimeInput.value });
    });

    startFromInput.addEventListener('input', () => { chrome.storage.local.set({ startFrom: startFromInput.value }); });
    
    repeatCountInput.addEventListener('input', () => { 
        if (parseInt(repeatCountInput.value, 10) < 1) {
            repeatCountInput.value = 1;
        }
        chrome.storage.local.set({ repeatCount: repeatCountInput.value }); 
    });
    
    // === THAY ĐỔI: Xóa toàn bộ listener của autoDownloadCheckbox ===
    // autoDownloadCheckbox.addEventListener('change', ...);

    // === THAY ĐỔI: Đơn giản hóa listener của superFastModeCheckbox ===
    superFastModeCheckbox.addEventListener('change', (event) => {
        const isEnabled = event.target.checked;
        chrome.storage.local.set({ superFastMode: isEnabled });
        toggleSuperFastModeUI(isEnabled);
    });

    superFastTimeInput.addEventListener('input', () => {
        if (parseInt(superFastTimeInput.value, 10) < 2) {
            superFastTimeInput.value = 2;
        }
        chrome.storage.local.set({ superFastTime: superFastTimeInput.value });
    });
    
    languageSelector.addEventListener('change', (event) => {
        const newLang = event.target.value;
        chrome.storage.local.set({ language: newLang });
        setLanguage(newLang);
    });

    uploadPromptButton.addEventListener('click', (event) => {
        event.stopPropagation();
        fileInput.click();
    });
    mainActionButton.addEventListener('click', handleMainActionClick);
    startNewProjectButton.addEventListener('click', () => handleStartChoice(false));
    startCurrentProjectButton.addEventListener('click', () => handleStartChoice(true));
    stopButton.addEventListener('click', handleStopClick);
    copyFailedButton.addEventListener('click', handleCopyFailedClick);
    navigateToWhiskButton.addEventListener('click', handleNavigateToWhisk);
    
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                promptsTextarea.value = content;
                promptsTextarea.dispatchEvent(new Event('input', { bubbles: true }));
                const promptCount = content.trim().split('\n').filter(p => p.trim() !== '').length;
                logMessage(i18n('log_imported', {count: promptCount, fileName: file.name}), 'info');
            };
            reader.readAsText(file);
        }
    });

    const returnToChoice = () => {
        // ... không thay đổi ...
        logic2WarningModal.style.display = 'none';
        settingsReminderModal.style.display = 'none';
        mainActionButton.style.display = 'none';
        startNewProjectButton.style.display = 'flex';
        startCurrentProjectButton.style.display = 'flex';
    };

    // === THAY ĐỔI: Các listener của modal không còn cần thiết, nhưng để lại không gây hại ===
    modalLogic2ContinueButton.addEventListener('click', () => {
        logic2WarningModal.style.display = 'none';
        logMessage(i18n('log_start_current_page'), 'warn');
        startAutomation(true);
    });
    modalLogic2ChangeModeButton.addEventListener('click', returnToChoice);
    modalLogic2CloseButton.addEventListener('click', returnToChoice);
    modalSettingsCloseButton.addEventListener('click', returnToChoice);
}

function setLanguage(lang) {
    // ... không thay đổi ...
    currentLang = lang;
    document.documentElement.lang = lang;
    const elements = document.querySelectorAll('[data-lang-key]');
    elements.forEach(el => {
        const key = el.getAttribute('data-lang-key');
        if (translations[lang] && translations[lang][key]) {
            if (['wrong_page_message', 'important_note_content', 'modal_tip_content', 'modal_logic2_warning_content'].includes(key)) {
                 el.innerHTML = i18n(key);
            } else {
                 el.textContent = i18n(key);
            }
        }
    });
    const placeholders = document.querySelectorAll('[data-lang-placeholder]');
    placeholders.forEach(el => {
        const key = el.getAttribute('data-lang-placeholder');
        if (translations[lang] && translations[lang][key]) {
            el.placeholder = i18n(key);
        }
    });
    const titles = document.querySelectorAll('[data-lang-title]');
    titles.forEach(el => {
        const key = el.getAttribute('data-lang-title');
        if (translations[lang] && translations[lang][key]) {
            el.title = i18n(key);
        }
    });
    updateMainButton();
    updateFailedPromptsUI();
    if (!isRunning) {
        liveStatus.textContent = i18n('status_ready');
    }
}

function handleMainActionClick() {
    // ... không thay đổi ...
    if (waitingForConfirmation) {
        // User xác nhận, bắt đầu chạy automation
        waitingForConfirmation = false;
        isRunning = true;
        stopRequested = false;
        isPaused = false;
        logMessage(i18n('log_session_ready'), 'system');
        updateButtonStates();
        mainLoop();
    } else if (!isRunning) {
        mainActionButton.style.display = 'none';
        startNewProjectButton.style.display = 'flex';
        startCurrentProjectButton.style.display = 'flex';
    } else {
        isPaused = !isPaused;
        if (isPaused) {
            updateLiveStatus(i18n('status_paused', {index: currentIndex + 1}), 'warn');
            logMessage(i18n('log_paused'), 'warn');
        } else {
            logMessage(i18n('log_resumed'), 'info');
        }
        updateMainButton();
    }
}

// === THAY ĐỔI: Đơn giản hóa hàm handleStartChoice, bỏ qua tất cả popup ===
function handleStartChoice(runOnCurrentPage) {
    mainActionButton.style.display = 'flex';
    startNewProjectButton.style.display = 'none';
    startCurrentProjectButton.style.display = 'none';
    
    if (runOnCurrentPage) {
        // Chạy trực tiếp, không hiển thị cảnh báo
        logMessage(i18n('log_start_current_page'), 'warn');
        startAutomation(true);
    } else {
        // Chạy trực tiếp, không hiển thị mẹo cài đặt
        startAutomation(false);
    }
}

function updateInputStates(disabled) {
    // ... không thay đổi ...
    promptsTextarea.disabled = disabled;
    uploadPromptButton.disabled = disabled;
    startFromInput.disabled = disabled;
    languageSelector.disabled = disabled;
    repeatCountInput.disabled = disabled;
    superFastModeCheckbox.disabled = disabled;
    
    if (disabled) {
        minWaitTimeInput.disabled = true;
        maxWaitTimeInput.disabled = true;
        autoDownloadCheckbox.disabled = true;
        superFastTimeInput.disabled = true;
    } else {
        toggleSuperFastModeUI(superFastModeCheckbox.checked);
    }
}

function getRandomWait(minSeconds, maxSeconds) {
    // ... không thay đổi ...
    const min = Math.max(parseFloat(minSeconds), 0);
    const max = Math.max(parseFloat(maxSeconds), min);
    return (Math.random() * (max - min) + min) * 1000;
}

async function updateInterfaceVisibility() {
    // ... không thay đổi ...
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const targetDomain = "https://labs.google/";
        if (tab && tab.url && tab.url.startsWith(targetDomain)) {
            wrongPageInterface.style.display = 'none';
        } else {
            wrongPageInterface.style.display = 'flex';
        }
    } catch(e) {
        wrongPageInterface.style.display = 'flex';
    }
}

function i18n(key, replacements = {}) {
    // ... không thay đổi ...
    let translation = (translations[currentLang] && translations[currentLang][key]) ? translations[currentLang][key] : (translations['en'][key] || `[${key}]`);
    for (const placeholder in replacements) {
        translation = translation.replace(`{${placeholder}}`, replacements[placeholder]);
    }
    return translation;
}

function getWhiskUrl() {
    // ... không thay đổi ...
    const baseUrl = "https://labs.google/fx/";
    const path = "tools/whisk/project";
    if (currentLang === 'vi') {
        return `${baseUrl}vi/${path}`;
    }
    return `${baseUrl}${path}`;
}

async function handleNavigateToWhisk() {
    // ... không thay đổi ...
    const whiskUrl = getWhiskUrl();
    try {
        const tabs = await chrome.tabs.query({ url: `${whiskUrl}*` });
        if (tabs.length > 0) {
            const targetTab = tabs[0];
            await chrome.tabs.update(targetTab.id, { active: true });
            await chrome.windows.update(targetTab.windowId, { focused: true });
        } else {
            await chrome.tabs.create({ url: whiskUrl });
        }
    } catch (e) { console.error("Error navigating:", e); }
}

async function mainLoop() {
    const repeatCount = Math.max(1, parseInt(repeatCountInput.value, 10) || 1);
    const totalTasks = promptList.length * repeatCount;
    const isFastMode = superFastModeCheckbox.checked; 
    const fastModeWaitSeconds = parseInt(superFastTimeInput.value, 10) || 5;

    while (currentIndex < promptList.length && isRunning && !stopRequested) {
        const prompt = promptList[currentIndex];

        for (let repeatIndex = 1; repeatIndex <= repeatCount; repeatIndex++) {
            await pauseIfNeeded();
            if (stopRequested) break; 

            const completedTasks = (currentIndex * repeatCount) + (repeatIndex - 1);
            updateProgressBar(completedTasks, totalTasks);
            
            const statusText = i18n('log_processing', { index: currentIndex + 1, total: promptList.length, repeat: repeatIndex, maxRepeat: repeatCount });
            updateLiveStatus(statusText);
            logMessage(statusText, 'info');

            const success = await injectScript(processPromptOnPage, [prompt]);
            if (success === undefined) { stopRequested = true; break; }
            if (!success) {
                addFailedPrompt(prompt, i18n("error_no_prompt_input_or_button"));
                resetState(i18n("error_critical_stopping"));
                return;
            }

            const errorFound = await monitorForErrors(isFastMode, fastModeWaitSeconds);
            if (stopRequested) break;
            
            if (errorFound) {
                updateLiveStatus(i18n('status_error_wait', {index: currentIndex + 1}), 'warn');
                addFailedPrompt(prompt, `Lỗi từ khóa hoặc vi phạm chính sách! (Lần lặp ${repeatIndex}/${repeatCount})`);
                const waitTime = isFastMode ? fastModeWaitSeconds * 1000 : getRandomWait(minWaitTimeInput.value, maxWaitTimeInput.value);
                await interruptibleSleep(waitTime);
            } else {
                // === THAY ĐỔI: Xóa khối logic gọi hàm tải ảnh ===
                // if (!isFastMode && autoDownloadCheckbox.checked) {
                //     await monitorDownloadsWithPolling(); 
                // }
                
                // === THAY ĐỔI: Thay vào đó, chỉ cần chờ một khoảng thời gian ===
                 const waitTime = isFastMode ? fastModeWaitSeconds * 1000 : getRandomWait(minWaitTimeInput.value, maxWaitTimeInput.value);
                 await interruptibleSleep(waitTime);
            }

            if (stopRequested) break;
        }

        if (stopRequested) break;
        logMessage(i18n('log_prompt_completed', { index: currentIndex + 1 }), 'system');
        currentIndex++;
    }

    if (stopRequested) {
        resetState(i18n('reset_user_stop'));
    } else if (isRunning) {
        updateProgressBar(totalTasks, totalTasks);
        resetState(i18n('reset_completed'));
    }
}

async function monitorForErrors(isFastMode = false, fastModeWaitSeconds = 5) {
    // ... không thay đổi ...
    if (isFastMode) {
        const totalWaitMs = Math.max(2000, fastModeWaitSeconds * 1000);
        const initialWait = 1000;
        const loopIterations = Math.floor((totalWaitMs - initialWait) / 1000);

        await interruptibleSleep(initialWait);
        if (stopRequested) return false;

        for (let i = 0; i < loopIterations; i++) {
            const errorFound = await injectScript(checkForErrorPopup, []);
            if (errorFound) return true;
            if (stopRequested) return false;
            if (i < loopIterations - 1) {
                 await interruptibleSleep(1000);
            }
            if (stopRequested) return false;
        }
        return false;
    } else {
        await interruptibleSleep(3000); 
        if (stopRequested) return false;

        for (let i = 0; i < 12; i++) {
            const errorFound = await injectScript(checkForErrorPopup, []);
            if (errorFound) return true;
            if (stopRequested) return false;
            await interruptibleSleep(1000);
            if (stopRequested) return false;
        }
        return false;
    }
}

async function pauseIfNeeded() {
    // ... không thay đổi ...
    while (isPaused && !stopRequested) { 
        await interruptibleSleep(500); 
    }
}

function handleStopClick() {
    // ... không thay đổi ...
    if (!isRunning) return;
    stopRequested = true;
    isPaused = false;
    if (pollingInterval) {
        clearInterval(pollingInterval);
        pollingInterval = null;
    }
    logMessage(i18n('log_stop_request'), 'warn');
}

function handleCopyFailedClick() {
    // ... không thay đổi ...
    const failedText = failedPromptsList.map(item => item.prompt).join('\n');
    if(failedText) {
        navigator.clipboard.writeText(failedText)
            .then(() => updateLiveStatus(i18n('status_copy_success'), 'success'))
            .catch(() => updateLiveStatus(i18n('status_copy_fail'), 'error'));
    }
}

function handleModalClose() {
    // ... không thay đổi ...
    if (hideReminderCheckbox.checked) {
        chrome.storage.local.set({ hideSettingsReminder: true });
    }
    settingsReminderModal.style.display = 'none';
}

function handleTabRemoval(tabId) {
    // ... không thay đổi ...
    if (tabId === whiskTabId && isRunning) {
        stopRequested = true;
        isPaused = false;
        if (pollingInterval) clearInterval(pollingInterval);
        resetState(i18n("error_tab_closed"));
    }
}

async function startAutomation(runOnCurrentPage = false) {
    // ... không thay đổi ...
    const prompts = promptsTextarea.value.trim().split('\n').filter(p => p.trim() !== '');
    if (prompts.length === 0) {
        updateLiveStatus(i18n('status_no_prompts'), 'error');
        resetState();
        return;
    }
    mainActionButton.disabled = true;
    updateLiveStatus(i18n('status_preparing'), 'info');
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        whiskTabId = tab.id;
        if (!runOnCurrentPage) {
            const targetUrl = getWhiskUrl();
            updateLiveStatus(i18n('status_creating_project'), 'info');
            const tabLoadedPromise = new Promise((resolve, reject) => {
                const listener = (tabId, changeInfo, updatedTab) => {
                    if (tabId === whiskTabId && updatedTab.url.startsWith(targetUrl) && changeInfo.status === 'complete') {
                        chrome.tabs.onUpdated.removeListener(listener);
                        resolve();
                    }
                };
                setTimeout(() => {
                    chrome.tabs.onUpdated.removeListener(listener);
                    reject(new Error("Timeout waiting for Whisk page to load."));
                }, 30000);
                chrome.tabs.onUpdated.addListener(listener);
            });
            await chrome.tabs.update(whiskTabId, { url: targetUrl });
            await tabLoadedPromise;
            await interruptibleSleep(getRandomWait(2.5, 4));
        }
        if (stopRequested) { resetState(i18n('reset_user_stop')); return; }
        chrome.tabs.onRemoved.addListener(handleTabRemoval);
        if (pollingInterval) clearInterval(pollingInterval);
        logDisplay.innerHTML = ''; 
        
        promptList = prompts;
        failedPromptsList = [];
        updateFailedPromptsUI();
        const startFrom = parseInt(startFromInput.value, 10) || 1;
        currentIndex = Math.max(0, startFrom - 1);
        globalNextImageIndex = 1;
        if (currentIndex >= promptList.length) {
            updateLiveStatus(i18n('status_invalid_start_pos', {start: startFrom, total: promptList.length}), 'error');
            resetState();
            return;
        }
        
        if (!runOnCurrentPage) {
            // Nếu tạo project mới, đợi user xác nhận
            waitingForConfirmation = true;
            updateLiveStatus(i18n('status_waiting_confirmation'), 'warn');
            updateButtonStates();
            updateInputStates(true);
        } else {
            // Nếu chạy trên project hiện tại, bắt đầu ngay
            logMessage(i18n('log_session_ready'), 'system');
            isRunning = true;
            stopRequested = false;
            isPaused = false;
            updateButtonStates();
            updateInputStates(true);
            mainLoop();
        }
    } catch (error) {
        updateLiveStatus(i18n('status_start_error', {error: error.message}), 'error');
        resetState(i18n('reset_error'));
    }
}

// === THAY ĐỔI: Xóa bỏ hoàn toàn hàm monitorDownloadsWithPolling ===

async function interruptibleSleep(ms) {
    // ... không thay đổi ...
    const checkInterval = 250;
    const steps = Math.ceil(ms / checkInterval);
    for (let i = 0; i < steps; i++) {
        if (stopRequested) return;
        await new Promise(resolve => setTimeout(resolve, checkInterval));
    }
}

function updateButtonStates() {
    // ... không thay đổi ...
    if(!mainActionButton) return;
    stopButton.disabled = !isRunning;
    updateMainButton();
}


function updateMainButton() {
    // ... không thay đổi ...
    if (!mainActionButton) return;
    const buttonSpan = mainActionButton.querySelector('span');
    if (waitingForConfirmation) {
        buttonSpan.textContent = i18n('confirm_button');
        mainActionButton.title = i18n('confirm_button_title');
        mainActionButton.disabled = false;
    } else if (!isRunning) {
        buttonSpan.textContent = i18n('start_button');
        mainActionButton.title = i18n('start_button_title');
        mainActionButton.disabled = false;
    } else if (isPaused) {
        buttonSpan.textContent = i18n('continue_button');
        mainActionButton.title = i18n('continue_button_title');
        mainActionButton.disabled = false;
    } else {
        buttonSpan.textContent = i18n('pause_button');
        mainActionButton.title = i18n('pause_button_title');
        mainActionButton.disabled = false;
    }
}

function updateProgressBar(completedTasks, totalTasks) {
    // ... không thay đổi ...
    if(!progressBar) return;
    const percent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    progressBar.value = percent;
}

function updateLiveStatus(message, type = 'info') {
    // ... không thay đổi ...
    if(!liveStatus) return;
    liveStatus.textContent = message;
    const colorMap = { 'info': 'var(--text-color)', 'success': 'var(--success-color)', 'warn': 'var(--warning-color)', 'error': 'var(--error-color)' };
    liveStatus.style.color = colorMap[type];
}

function logMessage(message, type = 'info') {
    // ... không thay đổi ...
    if (!logDisplay) return;
    const now = new Date();
    const timestamp = now.toLocaleTimeString('vi-VN');
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry log-${type}`;
    const timestampSpan = document.createElement('span');
    timestampSpan.className = 'log-timestamp';
    timestampSpan.textContent = timestamp;
    const messageSpan = document.createElement('span');
    messageSpan.className = 'log-message';
    let icon = '';
    switch (type) {
        case 'system':  icon = '🔵'; break;
        case 'success': icon = '🟢'; break;
        case 'warn':    icon = '🟡'; break;
        case 'error':   icon = '🔴'; break;
        case 'info':
        default:        icon = '⚪️'; break;
    }
    messageSpan.textContent = `${icon} ${message}`;
    logEntry.appendChild(timestampSpan);
    logEntry.appendChild(messageSpan);
    logDisplay.appendChild(logEntry);
    logDisplay.scrollTop = logDisplay.scrollHeight;
}

function addFailedPrompt(prompt, reason) {
    // ... không thay đổi ...
    failedPromptsList.push({ index: currentIndex + 1, prompt: prompt, reason: reason });
    updateFailedPromptsUI();
    logMessage(`Prompt ${currentIndex + 1} thất bại: ${reason || 'Không rõ lý do'}`, 'error');
}

function updateFailedPromptsUI() {
    // ... không thay đổi ...
    if(!failedPromptsDisplay) return;
    failedPromptsDisplay.innerHTML = '';
    const maxLength = 80;
    failedPromptsList.forEach(item => {
        const line = document.createElement('div');
        const truncatedPrompt = item.prompt.length > maxLength ? item.prompt.substring(0, maxLength) + '...' : item.prompt;
        line.textContent = `${item.index}. ${truncatedPrompt}`;
        line.title = `${item.prompt}\nLý do: ${item.reason}`;
        failedPromptsDisplay.appendChild(line);
    });
    failedSummary.innerHTML = i18n('failed_prompts_summary', {count: failedPromptsList.length});
}

function resetState(message) {
  // ... không thay đổi ...
  chrome.tabs.onRemoved.removeListener(handleTabRemoval);
  isRunning = false;
  isPaused = false;
  stopRequested = false;
  waitingForConfirmation = false;
  whiskTabId = null; 
  if (pollingInterval) clearInterval(pollingInterval);
  mainActionButton.style.display = 'flex';
  startNewProjectButton.style.display = 'none';
  startCurrentProjectButton.style.display = 'none';
  updateButtonStates();
  updateInputStates(false);
  if (message) {
      if(message.includes('✅')) {
          updateLiveStatus(message, 'success');
          logMessage(message, 'system');
      } else if (message.toLowerCase().includes('stopped by user') || message.toLowerCase().includes('đã dừng bởi người dùng')) {
          updateLiveStatus(message, 'warn');
          logMessage(message, 'warn');
      }
      else {
          updateLiveStatus(message, 'error');
          logMessage(message, 'error');
      }
  } else {
      updateLiveStatus(i18n('status_ready'));
      progressBar.value = 0;
  }
}

async function injectScript(func, args = []) {
  // ... không thay đổi ...
  if (!whiskTabId) {
      logMessage(i18n('log_critical_error'), 'error');
      return undefined;
  }
  try {
    const results = await chrome.scripting.executeScript({
      target: { tabId: whiskTabId }, 
      function: func,
      args: args
    });
    if (!results || results.length === 0) { return undefined; }
    return results[0].result;
  } catch (e) {
    if (e.message.includes("No tab with id")) {} 
    else if (!stopRequested) { logMessage(i18n('log_scripting_error', {error: e.message}), 'error'); }
    return undefined;
  }
}

function processPromptOnPage(prompt) {
    // ... không thay đổi ...
    const promptSelector = "textarea";
    const buttonSelector = "div > button.sc-bece3008-0";
    const promptInput = document.querySelector(promptSelector);
    const generateButton = document.querySelector(buttonSelector);
    if (promptInput && generateButton) {
        promptInput.value = prompt;
        promptInput.dispatchEvent(new Event('input', { bubbles: true }));
        generateButton.click();
        return true;
    }
    return false;
}

function checkForErrorPopup() {
    // ... không thay đổi ...
    const originalErrorTextVi = 'Chúng tôi không tạo được nội dung bạn yêu cầu';
    const originalErrorTextEn = "We couldn't generate the content you requested";
    const policyLinkHref = "https://policies.google.com/terms/generative-ai/use-policy";

    const divs = document.querySelectorAll('div');
    for (const div of divs) {
        const text = div.textContent;
        if (text.includes(originalErrorTextVi) || text.includes(originalErrorTextEn)) {
            return true;
        }
        const policyLink = div.querySelector(`a[href="${policyLinkHref}"]`);
        if (policyLink) {
            return true;
        }
    }
    return false;
}

// === TAB SWITCHING FUNCTIONALITY ===
function initTabSwitching() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            const targetContent = document.getElementById(targetTab + '-tab');
            if (targetContent) {
                targetContent.classList.add('active');
            }
        });
    });
}

// Initialize tab switching when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    initTabSwitching();
});

