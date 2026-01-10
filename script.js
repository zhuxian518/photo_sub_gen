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
    fontSize: null,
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
    elements.fontSize = document.getElementById('fontSize');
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
        const fontSize = parseInt(state.fontSize);
        lineHeight = fontSize * 1.2;
    }

    // 计算画布高度：原图高度 + 额外的字幕行高度
    // 第一行字幕在原图内，其他每行需要额外增加一行的高度
    const originalHeight = state.image.height;
    const extraHeight = subtitleLines > 0 ? (subtitleLines - 1) * lineHeight : 0;
    const canvasHeight = originalHeight + extraHeight;

    // Set canvas dimensions
    canvas.width = state.image.width;
    canvas.height = canvasHeight;

    // Draw original image at full resolution
    ctx.drawImage(state.image, 0, 0);

    // Draw subtitles
    drawSubtitles(ctx, canvas.width, canvasHeight, originalHeight, lineHeight);

    // Show canvas, hide placeholder
    canvas.style.display = 'block';
    elements.placeholder.style.display = 'none';
}

// Draw subtitles on canvas
function drawSubtitles(ctx, canvasWidth, canvasHeight, originalHeight, lineHeight) {
    const text = state.captionText.trim();
    if (!text) return;

    const lines = text.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) return;

    const fontSize = parseInt(state.fontSize);
    const bgHeight = lineHeight; // 背景条高度等于行高，无间隙

    // 计算原图底部背景条的源区域（所有字幕行都使用这个相同的背景）
    const sourceBgY = originalHeight - bgHeight;

    // Set font properties for high-quality text rendering
    const fontWeight = state.fontWeight === '300' ? '300' : state.fontWeight === 'bold' ? '700' : '400';

    // 启用高质量文字渲染
    ctx.textBaseline = 'middle';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 从底部向上排列字幕
    let startY = canvasHeight - bgHeight / 2;

    // Draw each line with the SAME background strip
    // 反转数组，让第一行文字在最上面
    lines.reverse().forEach((line, index) => {
        // 从下往上排列
        const y = startY - index * lineHeight;

        // 每次重新设置字体，确保渲染质量
        ctx.font = `${fontWeight} ${fontSize}px "${state.fontFamily}"`;

        const metrics = ctx.measureText(line);
        const textWidth = metrics.width;

        // 文字水平居中
        const textX = (canvasWidth - textWidth) / 2;

        // 绘制每行的背景条
        const bgY = y - bgHeight / 2;
        const bgWidth = canvasWidth; // 全宽

        // 关键：所有行都使用原图底部的相同背景条
        // 从原图底部复制背景条
        const sourceImageData = ctx.getImageData(0, sourceBgY, bgWidth, bgHeight);

        // 创建临时canvas处理该区域
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = bgWidth;
        tempCanvas.height = bgHeight;
        const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });

        // 将原图底部的背景条放到临时canvas
        tempCtx.putImageData(sourceImageData, 0, 0);

        // 在临时canvas上绘制半透明背景
        tempCtx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        tempCtx.fillRect(0, 0, bgWidth, bgHeight);

        // 将处理后的区域绘制到当前字幕行的位置
        ctx.drawImage(tempCanvas, 0, bgY);

        // 绘制文字描边
        ctx.strokeStyle = state.outlineColor;
        ctx.lineWidth = Math.max(2, fontSize * 0.08);
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeText(line, textX, y);

        // 绘制文字填充
        ctx.fillStyle = state.fontColor;
        ctx.fillText(line, textX, y);
    });
}

// Debounce function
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

    updatePreview();

    // Show success message
    elements.successMessage.classList.add('show');
    elements.saveBtn.disabled = false;

    // Hide success message after 3 seconds
    setTimeout(() => {
        elements.successMessage.classList.remove('show');
    }, 3000);
}

// Save image
function saveImage() {
    const canvas = elements.previewCanvas;
    const dataURL = canvas.toDataURL('image/png');

    // Create download link
    const link = document.createElement('a');
    const originalFileName = state.imageFile ? state.imageFile.name.replace(/\.[^/.]+$/, '') : 'image';
    link.download = `${originalFileName}_字幕.png`;
    link.href = dataURL;
    link.click();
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

    // Subtitle settings - real-time preview update
    const debouncedUpdate = debounce(updatePreview, 100);

    elements.captionHeight.addEventListener('input', (e) => {
        state.captionHeight = parseInt(e.target.value) || 80;
        debouncedUpdate();
    });

    elements.fontSize.addEventListener('input', (e) => {
        state.fontSize = parseInt(e.target.value) || 40;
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

    // Caption text
    elements.captionText.addEventListener('input', (e) => {
        state.captionText = e.target.value;
        updateCharCount();
        debouncedUpdate();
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
