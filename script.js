// State management
const state = {
    image: null,
    imageFile: null,
    captionHeight: 80,
    fontSize: 40,
    fontColor: '#ffffff',
    outlineColor: '#000000',
    fontFamily: 'Microsoft YaHei',
    fontWeight: 'normal',
    captionText: ''
};

// DOM Elements
const elements = {
    imageInput: null,
    uploadBtn: null,
    fileName: null,
    captionHeight: null,
    captionHeightValue: null,
    fontSize: null,
    fontSizeValue: null,
    fontColor: null,
    fontColorValue: null,
    outlineColor: null,
    outlineColorValue: null,
    fontFamily: null,
    fontWeight: null,
    captionText: null,
    charCount: null,
    generateBtn: null,
    saveBtn: null,
    successMessage: null,
    previewCanvas: null,
    placeholder: null
};

// Initialize DOM elements
function initElements() {
    elements.imageInput = document.getElementById('imageInput');
    elements.uploadBtn = document.getElementById('uploadBtn');
    elements.fileName = document.getElementById('fileName');
    elements.captionHeight = document.getElementById('captionHeight');
    elements.captionHeightValue = document.getElementById('captionHeightValue');
    elements.fontSize = document.getElementById('fontSize');
    elements.fontSizeValue = document.getElementById('fontSizeValue');
    elements.fontColor = document.getElementById('fontColor');
    elements.fontColorValue = document.getElementById('fontColorValue');
    elements.outlineColor = document.getElementById('outlineColor');
    elements.outlineColorValue = document.getElementById('outlineColorValue');
    elements.fontFamily = document.getElementById('fontFamily');
    elements.fontWeight = document.getElementById('fontWeight');
    elements.captionText = document.getElementById('captionText');
    elements.charCount = document.getElementById('charCount');
    elements.generateBtn = document.getElementById('generateBtn');
    elements.saveBtn = document.getElementById('saveBtn');
    elements.successMessage = document.getElementById('successMessage');
    elements.previewCanvas = document.getElementById('previewCanvas');
    elements.placeholder = document.getElementById('placeholder');
}

// Image upload handler
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.match('image.*')) {
        alert('请选择有效的图片文件（JPG、PNG）');
        return;
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
        alert('图片大小不能超过10MB');
        return;
    }

    state.imageFile = file;
    elements.fileName.textContent = file.name;

    // Read and display image
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            state.image = img;
            updatePreview();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Update preview canvas
function updatePreview() {
    if (!state.image) return;

    const canvas = elements.previewCanvas;
    const ctx = canvas.getContext('2d', { alpha: false }); // 优化性能

    // 计算字幕所需的总高度
    const text = state.captionText.trim();
    let subtitleLines = 0;
    let lineHeight = 0;

    if (text) {
        const lines = text.split('\n').filter(line => line.trim() !== '');
        subtitleLines = lines.length;
        // 使用字幕高度设置作为行高
        lineHeight = parseInt(state.captionHeight) || 80;
    }

    // 计算画布高度：原图高度 + 额外的字幕行高度
    // 第一行字幕在原图内，其他每行需要额外增加一行的高度
    const originalHeight = state.image.height;
    const originalWidth = state.image.width;

    // 根据字体大小动态计算缩放比例，保证字幕清晰度
    const fontSize = parseInt(state.fontSize) || 40;
    const minDimension = Math.min(originalWidth, originalHeight);
    // 如果字体大小相对于图片尺寸太大，需要放大输出
    let scale = 1;
    if (fontSize > minDimension * 0.05) {
        scale = Math.min(3, fontSize / (minDimension * 0.05));
    }

    const extraHeight = subtitleLines > 0 ? (subtitleLines - 1) * lineHeight : 0;
    const canvasWidth = Math.round(originalWidth * scale);
    const canvasHeight = Math.round((originalHeight + extraHeight) * scale);

    // Set canvas dimensions
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    // Draw original image scaled
    ctx.drawImage(state.image, 0, 0, canvasWidth, originalHeight * scale);

    // Draw subtitles (需要调整原始高度为缩放后的高度)
    drawSubtitles(ctx, canvas.width, canvas.height, originalHeight * scale, lineHeight * scale, fontSize * scale);

    // Show canvas, hide placeholder
    canvas.style.display = 'block';
    elements.placeholder.style.display = 'none';
}

// Draw subtitles on canvas (优化版本 - 复用临时canvas)
function drawSubtitles(ctx, canvasWidth, canvasHeight, originalHeight, lineHeight, scaledFontSize) {
    const text = state.captionText.trim();
    if (!text) return;

    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) return;

    const bgHeight = lineHeight; // 背景条高度等于行高，无间隙
    const bgWidth = canvasWidth; // 全宽

    // 计算原图底部背景条的源区域（所有字幕行都使用这个相同的背景）
    const sourceBgY = originalHeight - bgHeight;

    // Set font properties for high-quality text rendering
    const fontWeight = state.fontWeight === '300' ? '300' : state.fontWeight === 'bold' ? '700' : '400';

    // 启用高质量文字渲染
    ctx.textBaseline = 'middle';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 性能优化：只提取一次背景条，在循环外创建临时canvas
    const sourceImageData = ctx.getImageData(0, sourceBgY, bgWidth, bgHeight);

    // 创建临时canvas（只创建一次，循环中复用）
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = bgWidth;
    tempCanvas.height = bgHeight;
    const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });

    // 将原图底部的背景条放到临时canvas并添加遮罩（只执行一次）
    tempCtx.putImageData(sourceImageData, 0, 0);
    tempCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    tempCtx.fillRect(0, 0, bgWidth, bgHeight);

    // 从底部向上排列字幕
    let startY = canvasHeight - bgHeight / 2;

    // Draw each line with pre-processed background strip
    // 反转数组，让第一行文字在最上面
    lines.reverse().forEach((line, index) => {
        // 从下往上排列
        const y = startY - index * lineHeight;

        // 设置字体（使用缩放后的字体大小）
        ctx.font = `${fontWeight} ${Math.round(scaledFontSize)}px "${state.fontFamily}"`;

        const metrics = ctx.measureText(line);
        const textWidth = metrics.width;

        // 文字水平居中
        const textX = (canvasWidth - textWidth) / 2;

        // 绘制预处理的背景条（直接复用，无需重复创建canvas）
        const bgY = y - bgHeight / 2;
        ctx.drawImage(tempCanvas, 0, bgY);

        // 绘制文字描边
        ctx.strokeStyle = state.outlineColor;
        ctx.lineWidth = Math.max(2, scaledFontSize * 0.08);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeText(line, textX, y);

        // 绘制文字填充
        ctx.fillStyle = state.fontColor;
        ctx.fillText(line, textX, y);
    });
}

// Debounce function - 增加延迟以减少卡顿
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Generate subtitle image
function generateSubtitleImage() {
    if (!state.image) {
        alert('请先上传图片');
        return;
    }

    if (!state.captionText.trim()) {
        alert('请输入字幕内容');
        return;
    }

    // 添加加载状态
    elements.generateBtn.classList.add('loading');
    elements.generateBtn.disabled = true;
    elements.generateBtn.querySelector('span').textContent = '处理中...';

    // 使用 setTimeout 让UI有时间更新
    setTimeout(() => {
        updatePreview();

        // 等待DOM更新完成后再显示成功消息
        requestAnimationFrame(() => {
            setTimeout(() => {
                // Show success message
                elements.successMessage.classList.add('show');
                elements.saveBtn.disabled = false;

                // 移除加载状态
                elements.generateBtn.classList.remove('loading');
                elements.generateBtn.disabled = false;
                elements.generateBtn.querySelector('span').textContent = '生成字幕图片';

                // Hide success message after 3 seconds
                setTimeout(() => {
                    elements.successMessage.classList.remove('show');
                }, 3000);
            }, 300); // 给UI一些时间完成渲染
        });
    }, 100);
}

// Save image - 使用toBlob优化大图性能
function saveImage() {
    const canvas = elements.previewCanvas;

    // 添加加载状态
    elements.saveBtn.classList.add('loading');
    elements.saveBtn.disabled = true;
    elements.saveBtn.querySelector('span').textContent = '保存中...';

    // 使用 setTimeout 让UI有时间更新
    setTimeout(() => {
        // 使用 toBlob 而不是 toDataURL，性能更好
        canvas.toBlob((blob) => {
            // Create download link
            const link = document.createElement('a');
            const originalFileName = state.imageFile ? state.imageFile.name.replace(/\.[^/.]+$/, '') : 'image';
            link.download = `${originalFileName}_字幕.png`;
            link.href = URL.createObjectURL(blob);
            link.click();

            // 清理URL
            setTimeout(() => URL.revokeObjectURL(link.href), 100);

            // 移除加载状态
            elements.saveBtn.classList.remove('loading');
            elements.saveBtn.disabled = false;
            elements.saveBtn.querySelector('span').textContent = '保存图片';
        }, 'image/png', 0.9); // 使用0.9质量加快速度
    }, 50);
}

// Update character count
function updateCharCount() {
    const count = state.captionText.length;
    elements.charCount.textContent = `${count} 字符`;
}

// Event listeners
function setupEventListeners() {
    // Image upload
    elements.uploadBtn.addEventListener('click', () => elements.imageInput.click());
    elements.imageInput.addEventListener('change', handleImageUpload);

    // Drag and drop support
    const uploadArea = document.querySelector('.upload-area');
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#1890ff';
    });
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '#d9d9d9';
    });
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#d9d9d9';
        const file = e.dataTransfer.files[0];
        if (file) {
            const event = { target: { files: [file] } };
            handleImageUpload(event);
        }
    });

    // Subtitle settings - real-time preview update (增加防抖延迟到300ms)
    const debouncedUpdate = debounce(updatePreview, 300);

    elements.captionHeight.addEventListener('input', (e) => {
        state.captionHeight = parseInt(e.target.value) || 80;
        elements.captionHeightValue.textContent = e.target.value + 'px';
        debouncedUpdate();
    });

    elements.fontSize.addEventListener('input', (e) => {
        state.fontSize = parseInt(e.target.value) || 40;
        elements.fontSizeValue.textContent = e.target.value + 'px';
        debouncedUpdate();
    });

    elements.fontColor.addEventListener('input', (e) => {
        state.fontColor = e.target.value;
        elements.fontColorValue.textContent = e.target.value;
        debouncedUpdate();
    });

    elements.outlineColor.addEventListener('input', (e) => {
        state.outlineColor = e.target.value;
        elements.outlineColorValue.textContent = e.target.value;
        debouncedUpdate();
    });

    elements.fontFamily.addEventListener('change', (e) => {
        state.fontFamily = e.target.value;
        debouncedUpdate();
    });

    elements.fontWeight.addEventListener('change', (e) => {
        state.fontWeight = e.target.value;
        debouncedUpdate();
    });

    // Caption text - 文本输入使用更长的防抖延迟(500ms)
    const debouncedTextUpdate = debounce(updatePreview, 500);

    elements.captionText.addEventListener('input', (e) => {
        state.captionText = e.target.value;
        updateCharCount();
        debouncedTextUpdate();
    });

    // Action buttons
    elements.generateBtn.addEventListener('click', generateSubtitleImage);
    elements.saveBtn.addEventListener('click', saveImage);
}

// Initialize application
function init() {
    initElements();
    setupEventListeners();
    console.log('图片字幕生成器已加载');
}

// Start application when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
