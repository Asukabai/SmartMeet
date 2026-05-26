<template>
  <div class="annotation-root">
    <!-- 批注画布和工具栏 -->
    <div v-if="viewMode === 'screen-share'" class="annotation-container">
      <!-- 批注画布 -->
      <canvas
        ref="annotationCanvas"
        class="annotation-canvas"
        :class="{ 'fullscreen-canvas': isFullscreen }"
        @click="handleAnnotationClick"
        @mousedown="handleAnnotationStart"
        @mousemove="handleAnnotationMove"
        @mouseup="handleAnnotationEnd"
        @mouseleave="handleAnnotationEnd"
        @touchstart="handleAnnotationStart"
        @touchmove="handleAnnotationMove"
        @touchend="handleAnnotationEnd"
      ></canvas>
      
      <!-- 批注工具栏 -->
      <div v-if="isAnnotating && isPC" class="annotation-toolbar" :class="{ 'collapsed': toolbarCollapsed }">
        <div v-if="toolbarCollapsed" class="collapse-only">
          <button class="annotation-action-btn collapse-btn" :title="toolbarCollapsed ? '展开工具栏' : '折叠工具栏'" @click.stop="toggleToolbar">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z"/>
            </svg>
          </button>
        </div>
        <div v-else class="toolbar-content">
          <div class="annotation-tool-group">
            <button
              v-for="tool in annotationTools"
              :key="tool.id"
              :class="['annotation-tool-btn', { active: currentAnnotationTool === tool.id }]"
              :title="tool.name"
              @click.stop="selectAnnotationTool(tool.id)"
            >
              <span v-html="tool.icon"></span>
            </button>
          </div>
          <div class="annotation-divider"></div>
          <div class="annotation-color-group">
            <button
              v-for="color in annotationColors"
              :key="color.value"
              :class="['annotation-color-btn', { active: currentAnnotationColor === color.value }]"
              :style="{ backgroundColor: color.value }"
              :title="color.name"
              @click.stop="selectAnnotationColor(color.value)"
            ></button>
          </div>
          <div class="annotation-divider"></div>
          <div class="annotation-size-group">
            <button
              v-for="size in annotationSizes"
              :key="size.value"
              :class="['annotation-size-btn', { active: currentAnnotationSize === size.value }]"
              :title="size.name"
              @click.stop="selectAnnotationSize(size.value)"
            >
              <span class="size-dot" :style="{ width: size.value + 4 + 'px', height: size.value + 4 + 'px' }"></span>
            </button>
          </div>
          <div class="annotation-divider"></div>
          <div class="annotation-action-group">
            <button class="annotation-action-btn" title="撤销" @click.stop="undoAnnotation" :disabled="annotationHistoryIndex < 0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z"/>
              </svg>
            </button>
            <button class="annotation-action-btn" title="重做" @click.stop="redoAnnotation" :disabled="annotationHistoryIndex >= annotationHistory.length - 1">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z"/>
              </svg>
            </button>
            <button class="annotation-action-btn" title="清除全部" @click.stop="clearAllAnnotations">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
            </button>
            <button class="annotation-action-btn" title="折叠工具栏" @click.stop="toggleToolbar">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z"/>
              </svg>
            </button>
            <button class="annotation-action-btn close-btn" title="退出批注" @click.stop="exitAnnotationMode">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      <!-- 正在批注的用户提示 -->
      <div v-if="annotatingUsersList.length > 0" class="annotating-users-hint">
        正在批注: {{ annotatingUsersList.join('、') }}
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AnnotationCanvas',
  props: {
    viewMode: {
      type: String,
      default: 'grid'
    },
    isFullscreen: {
      type: Boolean,
      default: false
    },
    isPC: {
      type: Boolean,
      default: true
    },
    room: {
      type: Object,
      default: null
    },
    localParticipantId: {
      type: String,
      default: ''
    },
    isDisconnected: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isAnnotating: false, // 是否正在批注模式
      annotationCanvas: null, // 批注Canvas DOM引用
      annotationCtx: null, // 批注Canvas 2D上下文
      currentAnnotationTool: 'pen', // 当前工具: pen(画笔), highlighter(荧光笔), arrow(箭头), rectangle(矩形), circle(圆形), text(文字), eraser(橡皮擦)
      currentAnnotationColor: '#FF0000', // 当前颜色
      currentAnnotationSize: 3, // 当前粗细
      annotationHistory: [], // 批注历史（用于撤销）
      annotationHistoryIndex: -1, // 当前历史位置
      isDrawing: false, // 是否正在绘制
      lastX: 0, // 上一个点的X坐标
      lastY: 0, // 上一个点的Y坐标
      remoteAnnotations: new Map(), // 远程批注者的绘制状态（key: participantId, value: {lastX, lastY}）
      // 批注颜色选项
      annotationColors: [
        { name: '红色', value: '#FF0000' },
        { name: '蓝色', value: '#0066FF' },
        { name: '绿色', value: '#00CC00' },
        { name: '黄色', value: '#FFCC00' },
        { name: '黑色', value: '#000000' },
        { name: '白色', value: '#FFFFFF' },
      ],
      // 批注粗细选项
      annotationSizes: [
        { name: '细', value: 2 },
        { name: '中', value: 4 },
        { name: '粗', value: 6 },
        { name: '特粗', value: 10 },
      ],
      // 批注工具选项
      annotationTools: [
        { id: 'pen', name: '画笔', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>' },
        { id: 'highlighter', name: '荧光笔', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M6 14l3 3v5h6v-5l3-3V9H6v5zm5-12h2v3h-2V2zM3.5 5.88l1.41-1.41 2.12 2.12-1.41 1.41L3.5 5.88zm13.46.71l2.12-2.12 1.41 1.41-2.12 2.12-1.41-1.41z"/></svg>' },
        { id: 'arrow', name: '箭头', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8-8-8z"/></svg>' },
        { id: 'rectangle', name: '矩形', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 5H5c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 12H5V7h14v10z"/></svg>' },
        { id: 'circle', name: '圆形', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/></svg>' },
        { id: 'eraser', name: '橡皮擦', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M15.14 3c-.51 0-1.02.2-1.41.59L2.59 14.73c-.78.78-.78 2.05 0 2.83l3.85 3.85c.39.39.9.59 1.41.59h9.3c.53 0 1.04-.21 1.41-.59l4.86-4.86c.78-.78.78-2.05 0-2.83L13.86 3.29c-.39-.39-.9-.29-1.41-.29h-.31zM7.5 18l-3-3 7-7 3 3-7 7zm7.85-11.15l-1.41 1.41L11 11.41l-2 2-1.41-1.41L10.59 9l-2-2 1.41-1.41L13 8.59l2 2z"/></svg>' },
      ],
      // 工具栏状态
      toolbarCollapsed: false,
      // 正在批注的用户
      annotatingUsers: new Set(),
    };
  },
  computed: {
    annotatingUsersList() {
      return Array.from(this.annotatingUsers);
    }
  },
  mounted() {
    // 监听窗口大小变化，调整画布尺寸
    window.addEventListener('resize', this.resizeCanvas);
  },
  beforeUnmount() {
    // 移除事件监听器
    window.removeEventListener('resize', this.resizeCanvas);
  },
  methods: {
    // ==================== 批注功能 ====================
    initAnnotationCanvas() {
      const canvas = this.$refs.annotationCanvas;
      if (!canvas) {
        console.warn('批注画布未找到');
        return;
      }
      this.annotationCanvas = canvas;
      this.annotationCtx = canvas.getContext('2d');

      // 强制设置画布尺寸，确保在任何位置都能正确初始化
      const container = canvas.parentElement;
      if (container) {
        // 先设置样式确保容器尺寸正确
        container.style.position = 'relative';
        container.style.width = '100%';
        container.style.height = '100%';
        
        // 强制刷新布局
        container.offsetHeight;
        
        const rect = container.getBoundingClientRect();

        canvas.width = rect.width;
        canvas.height = rect.height;
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        canvas.style.cursor = 'crosshair';
        canvas.style.pointerEvents = 'auto';
        canvas.style.zIndex = '10';

        this.redrawAllAnnotations();
      }
    },

    resizeCanvas() {
      if (this.annotationCanvas) {
        const container = this.annotationCanvas.parentElement;
        if (container) {
          // 强制刷新布局
          container.offsetHeight;
          
          const rect = container.getBoundingClientRect();
          this.annotationCanvas.width = rect.width;
          this.annotationCanvas.height = rect.height;
          this.redrawAllAnnotations();
        }
      }
    },

    startAnnotation() {
      if (this.viewMode !== 'screen-share') {
        console.warn('只有在共享屏幕模式下才能使用批注功能');
        return;
      }

      this.isAnnotating = true;
      // 确保canvas元素已经渲染出来
      this.$nextTick(() => {
        // 强制刷新布局
        const container = this.$el;
        if (container) {
          container.offsetHeight;
        }
        this.initAnnotationCanvas();
        // 再次确保canvas已经初始化
        this.$nextTick(() => {
          this.initAnnotationCanvas();
          console.log('✅ 进入批注模式，画布已初始化');
        });
      });
    },

    exitAnnotationMode() {
      this.isAnnotating = false;
      console.log('❌ 退出批注模式');
      this.$emit('annotation-notification', '已退出批注模式');
      this.$emit('exit-annotation');
    },

    handleAnnotationStart(e) {
      console.log('🔴 触发 handleAnnotationStart', {
        isAnnotating: this.isAnnotating,
        annotationCtx: !!this.annotationCtx,
        annotationCanvas: !!this.annotationCanvas,
        isPC: this.isPC,
        currentTool: this.currentAnnotationTool
      });
      
      if (!this.isAnnotating || !this.annotationCtx || !this.annotationCanvas || !this.isPC) {
        console.log('❌ 条件不满足，跳过绘制');
        return;
      }

      e.preventDefault();
      const pos = this.getAnnotationPosition(e);
      console.log('📍 开始绘制位置:', pos);
      
      this.isDrawing = true;
      this.lastX = pos.x;
      this.lastY = pos.y;

      // 添加当前用户到正在批注的列表
      const userName = this.getDisplayNameById(this.localParticipantId);
      this.annotatingUsers.add(userName);

      if (this.currentAnnotationTool === 'eraser') {
        this.annotationCtx.globalCompositeOperation = 'destination-out';
        console.log('🧽 使用橡皮擦');
      } else {
        this.annotationCtx.globalCompositeOperation = 'source-over';
        console.log('🖌️ 使用画笔，颜色:', this.currentAnnotationColor, '大小:', this.currentAnnotationSize);
      }

      if (this.currentAnnotationTool === 'rectangle' || this.currentAnnotationTool === 'circle' || this.currentAnnotationTool === 'arrow') {
        this.annotationCtx.beginPath();
        this.annotationCtx.moveTo(pos.x, pos.y);
        console.log('🔷 开始绘制形状:', this.currentAnnotationTool);
      } else if (this.currentAnnotationTool === 'highlighter') {
        this.annotationCtx.globalAlpha = 0.4;
        this.annotationCtx.lineWidth = this.currentAnnotationSize * 3;
        this.annotationCtx.lineCap = 'round';
        this.annotationCtx.lineJoin = 'round';
        this.annotationCtx.strokeStyle = this.currentAnnotationColor;
        this.annotationCtx.beginPath();
        this.annotationCtx.moveTo(pos.x, pos.y);
        console.log('✨ 使用荧光笔');
      } else {
        this.annotationCtx.lineWidth = this.currentAnnotationSize;
        this.annotationCtx.lineCap = 'round';
        this.annotationCtx.lineJoin = 'round';
        this.annotationCtx.strokeStyle = this.currentAnnotationColor;
        this.annotationCtx.beginPath();
        this.annotationCtx.moveTo(pos.x, pos.y);
        console.log('✏️ 使用普通画笔');
      }
    },

    handleAnnotationMove(e) {
      if (!this.isDrawing || !this.isAnnotating || !this.annotationCtx || !this.annotationCanvas || !this.isPC) {
        console.log('❌ 移动绘制条件不满足');
        return;
      }

      e.preventDefault();
      const pos = this.getAnnotationPosition(e);
      console.log('📏 移动到位置:', pos);

      if (this.currentAnnotationTool === 'pen' || this.currentAnnotationTool === 'highlighter' || this.currentAnnotationTool === 'eraser') {
        this.annotationCtx.lineTo(pos.x, pos.y);
        this.annotationCtx.stroke();
        this.lastX = pos.x;
        this.lastY = pos.y;
        console.log('🎨 绘制线段');

        this.sendAnnotationData({
          type: 'stroke',
          tool: this.currentAnnotationTool,
          x: pos.x,
          y: pos.y,
          lastX: this.lastX,
          lastY: this.lastY,
          color: this.currentAnnotationColor,
          size: this.currentAnnotationSize,
          isStart: false
        });
      } else if (this.currentAnnotationTool === 'rectangle' || this.currentAnnotationTool === 'circle' || this.currentAnnotationTool === 'arrow') {
        // 直接清除画布并绘制历史记录，避免异步加载的问题
        this.annotationCtx.clearRect(0, 0, this.annotationCanvas.width, this.annotationCanvas.height);
        console.log('🗑️ 清除画布');
        
        // 绘制历史记录
        if (this.annotationHistoryIndex >= 0 && this.annotationHistory[this.annotationHistoryIndex]) {
          const img = new Image();
          img.onload = () => {
            if (this.isDrawing) {
              this.annotationCtx.drawImage(img, 0, 0);
              console.log('🖼️ 绘制历史记录');
              // 重新绘制当前形状
              this.drawCurrentShape(pos);
            }
          };
          img.src = this.annotationHistory[this.annotationHistoryIndex];
        } else {
          // 如果没有历史记录，直接绘制当前形状
          this.drawCurrentShape(pos);
        }
      }
    },

    drawCurrentShape(pos) {
      if (!this.annotationCtx || !this.annotationCanvas || !this.isDrawing) {
        console.log('❌ 绘制形状条件不满足');
        return;
      }

      this.annotationCtx.globalAlpha = 1;
      this.annotationCtx.lineWidth = this.currentAnnotationSize;
      this.annotationCtx.strokeStyle = this.currentAnnotationColor;
      this.annotationCtx.lineCap = 'round';
      this.annotationCtx.lineJoin = 'round';

      if (this.currentAnnotationTool === 'rectangle') {
        this.annotationCtx.strokeRect(this.lastX, this.lastY, pos.x - this.lastX, pos.y - this.lastY);
        console.log('🔲 绘制矩形:', { startX: this.lastX, startY: this.lastY, width: pos.x - this.lastX, height: pos.y - this.lastY });
      } else if (this.currentAnnotationTool === 'circle') {
        const radius = Math.sqrt(Math.pow(pos.x - this.lastX, 2) + Math.pow(pos.y - this.lastY, 2));
        this.annotationCtx.beginPath();
        this.annotationCtx.arc(this.lastX, this.lastY, radius, 0, Math.PI * 2);
        this.annotationCtx.stroke();
        console.log('🔴 绘制圆形:', { centerX: this.lastX, centerY: this.lastY, radius: radius });
      } else if (this.currentAnnotationTool === 'arrow') {
        this.drawArrow(this.lastX, this.lastY, pos.x, pos.y);
        console.log('➡️ 绘制箭头:', { startX: this.lastX, startY: this.lastY, endX: pos.x, endY: pos.y });
      }
    },

    handleAnnotationEnd(e) {
      if (!this.isDrawing || !this.isAnnotating || !this.annotationCtx || !this.annotationCanvas || !this.isPC) {
        console.log('❌ 结束绘制条件不满足');
        return;
      }

      e.preventDefault();
      const pos = this.getAnnotationPosition(e);
      console.log('✅ 结束绘制位置:', pos);
      
      this.isDrawing = false;
      this.annotationCtx.globalAlpha = 1;

      if (this.currentAnnotationTool === 'rectangle') {
        this.annotationCtx.lineWidth = this.currentAnnotationSize;
        this.annotationCtx.strokeStyle = this.currentAnnotationColor;
        this.annotationCtx.strokeRect(this.lastX, this.lastY, pos.x - this.lastX, pos.y - this.lastY);
        console.log('🔲 完成绘制矩形');
        this.sendAnnotationData({
          type: 'shape',
          tool: 'rectangle',
          startX: this.lastX,
          startY: this.lastY,
          endX: pos.x,
          endY: pos.y,
          color: this.currentAnnotationColor,
          size: this.currentAnnotationSize
        });
      } else if (this.currentAnnotationTool === 'circle') {
        const radius = Math.sqrt(Math.pow(pos.x - this.lastX, 2) + Math.pow(pos.y - this.lastY, 2));
        this.annotationCtx.beginPath();
        this.annotationCtx.arc(this.lastX, this.lastY, radius, 0, Math.PI * 2);
        this.annotationCtx.stroke();
        console.log('🔴 完成绘制圆形');
        this.sendAnnotationData({
          type: 'shape',
          tool: 'circle',
          centerX: this.lastX,
          centerY: this.lastY,
          radius: radius,
          color: this.currentAnnotationColor,
          size: this.currentAnnotationSize
        });
      } else if (this.currentAnnotationTool === 'arrow') {
        this.drawArrow(this.lastX, this.lastY, pos.x, pos.y);
        console.log('➡️ 完成绘制箭头');
        this.sendAnnotationData({
          type: 'shape',
          tool: 'arrow',
          startX: this.lastX,
          startY: this.lastY,
          endX: pos.x,
          endY: pos.y,
          color: this.currentAnnotationColor,
          size: this.currentAnnotationSize
        });
      } else {
        console.log('✏️ 完成绘制线条');
      }

      this.saveAnnotationState();
      console.log('💾 保存批注状态');
      
      // 从正在批注的列表中移除当前用户
      const userName = this.getDisplayNameById(this.localParticipantId);
      this.annotatingUsers.delete(userName);
      console.log('👤 移除正在批注的用户:', userName);
    },

    drawArrow(fromX, fromY, toX, toY) {
      const ctx = this.annotationCtx;
      const headLength = 15;
      const angle = Math.atan2(toY - fromY, toX - fromX);

      ctx.lineWidth = this.currentAnnotationSize;
      ctx.strokeStyle = this.currentAnnotationColor;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.beginPath();
      ctx.moveTo(fromX, fromY);
      ctx.lineTo(toX, toY);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(toX, toY);
      ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fillStyle = this.currentAnnotationColor;
      ctx.fill();
    },

    handleAnnotationClick(e) {
      // 只有在批注模式下才阻止事件冒泡
      if (this.isAnnotating) {
        e.stopPropagation();
      }
    },

    getAnnotationPosition(e) {
      const canvas = this.annotationCanvas;
      if (!canvas) {
        return { x: 0, y: 0 };
      }
      const rect = canvas.getBoundingClientRect();

      let clientX, clientY;
      if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if (e.changedTouches && e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX;
        clientY = e.changedTouches[0].clientY;
      } else {
        clientX = e.clientX;
        clientY = e.clientY;
      }

      return {
        x: (clientX - rect.left) * (canvas.width / rect.width),
        y: (clientY - rect.top) * (canvas.height / rect.height)
      };
    },

    selectAnnotationTool(toolId) {
      this.currentAnnotationTool = toolId;
      console.log('选择批注工具:', toolId);
      // 获取工具名称
      const tool = this.annotationTools.find(t => t.id === toolId);
      if (tool) {
        this.$emit('annotation-notification', `已选择${tool.name}`);
      }
    },

    selectAnnotationColor(color) {
      this.currentAnnotationColor = color;
      console.log('选择批注颜色:', color);
      // 获取颜色名称
      const colorItem = this.annotationColors.find(c => c.value === color);
      if (colorItem) {
        this.$emit('annotation-notification', `已选择${colorItem.name}`);
      }
    },

    selectAnnotationSize(size) {
      this.currentAnnotationSize = size;
      console.log('选择批注粗细:', size);
      // 获取尺寸名称
      const sizeItem = this.annotationSizes.find(s => s.value === size);
      if (sizeItem) {
        this.$emit('annotation-notification', `已选择${sizeItem.name}`);
      }
    },

    saveAnnotationState() {
      if (!this.annotationCanvas) return;

      const imageData = this.annotationCanvas.toDataURL();
      if (this.annotationHistoryIndex < this.annotationHistory.length - 1) {
        this.annotationHistory = this.annotationHistory.slice(0, this.annotationHistoryIndex + 1);
      }
      this.annotationHistory.push(imageData);
      this.annotationHistoryIndex = this.annotationHistory.length - 1;

      if (this.annotationHistory.length > 50) {
        this.annotationHistory.shift();
        this.annotationHistoryIndex--;
      }
    },

    undoAnnotation() {
      if (this.annotationHistoryIndex < 0) return;

      this.annotationHistoryIndex--;
      this.redrawAllAnnotations();

      this.sendAnnotationData({
        type: 'undo',
        historyIndex: this.annotationHistoryIndex
      });
      this.$emit('annotation-notification', '已撤销上一步操作');
    },

    redoAnnotation() {
      if (this.annotationHistoryIndex >= this.annotationHistory.length - 1) return;

      this.annotationHistoryIndex++;
      this.redrawAllAnnotations();

      this.sendAnnotationData({
        type: 'redo',
        historyIndex: this.annotationHistoryIndex
      });
      this.$emit('annotation-notification', '已重做操作');
    },

    redrawAllAnnotations() {
      if (!this.annotationCtx || !this.annotationCanvas) return;

      this.annotationCtx.clearRect(0, 0, this.annotationCanvas.width, this.annotationCanvas.height);

      if (this.annotationHistoryIndex >= 0 && this.annotationHistory[this.annotationHistoryIndex]) {
        const img = new Image();
        img.onload = () => {
          this.annotationCtx.drawImage(img, 0, 0);
        };
        img.src = this.annotationHistory[this.annotationHistoryIndex];
      }
    },

    clearAllAnnotations() {
      this.annotationHistory = [];
      this.annotationHistoryIndex = -1;
      if (this.annotationCtx && this.annotationCanvas) {
        this.annotationCtx.clearRect(0, 0, this.annotationCanvas.width, this.annotationCanvas.height);
      }
      this.sendAnnotationData({ type: 'clearAll' });
      this.$emit('annotation-notification', '已清除所有批注');
    },

    sendAnnotationData(data) {
      if (!this.room || this.isDisconnected) return;

      const message = {
        type: 'annotation',
        participantId: this.localParticipantId,
        participantName: this.getDisplayNameById(this.localParticipantId),
        timestamp: Date.now(),
        data: data,
        isDrawing: this.isDrawing
      };

      try {
        this.room.localParticipant.publishData(
          new TextEncoder().encode(JSON.stringify(message)),
          { reliable: true }
        );
      } catch (error) {
        console.error('发送批注数据失败:', error);
      }
    },

    toggleToolbar() {
      this.toolbarCollapsed = !this.toolbarCollapsed;
      this.$emit('annotation-notification', this.toolbarCollapsed ? '工具栏已折叠' : '工具栏已展开');
    },

    handleReceivedAnnotation(message) {
      const participantId = message.participantId;
      const participantName = message.participantName;
      const annotationData = message.data;
      const isDrawing = message.isDrawing || false;

      // 更新正在批注的用户列表
      if (isDrawing) {
        this.annotatingUsers.add(participantName);
      } else {
        this.annotatingUsers.delete(participantName);
      }

      if (annotationData.type === 'clearAll') {
        this.annotationHistory = [];
        this.annotationHistoryIndex = -1;
        if (this.annotationCtx && this.annotationCanvas) {
          this.annotationCtx.clearRect(0, 0, this.annotationCanvas.width, this.annotationCanvas.height);
        }
        return;
      }

      if (annotationData.type === 'undo') {
        this.annotationHistoryIndex = annotationData.historyIndex;
        this.redrawAllAnnotations();
        return;
      }

      if (annotationData.type === 'redo') {
        this.annotationHistoryIndex = annotationData.historyIndex;
        this.redrawAllAnnotations();
        return;
      }

      if (annotationData.type === 'sync-state') {
        // 接收批注状态同步
        if (annotationData.history) {
          this.annotationHistory = annotationData.history;
          this.annotationHistoryIndex = annotationData.historyIndex;
          this.redrawAllAnnotations();
          console.log('📝 收到批注状态同步，历史记录长度:', this.annotationHistory.length);
        }
        return;
      }

      if (annotationData.type === 'request-sync') {
        // 收到同步请求，发送当前状态
        this.sendAnnotationSyncState(participantId);
        return;
      }

      if (!this.annotationCtx || !this.annotationCanvas) return;

      if (annotationData.type === 'stroke') {
        this.annotationCtx.globalCompositeOperation = annotationData.tool === 'eraser' ? 'destination-out' : 'source-over';
        this.annotationCtx.lineWidth = annotationData.size;
        this.annotationCtx.lineCap = 'round';
        this.annotationCtx.lineJoin = 'round';
        this.annotationCtx.strokeStyle = annotationData.color;

        if (annotationData.tool === 'highlighter') {
          this.annotationCtx.globalAlpha = 0.4;
          this.annotationCtx.lineWidth = annotationData.size * 3;
        } else {
          this.annotationCtx.globalAlpha = 1;
        }

        // 获取远程参与者的绘制状态
        let remoteState = this.remoteAnnotations.get(participantId);
        if (!remoteState) {
          remoteState = {
            isDrawing: false,
            lastX: 0,
            lastY: 0,
            tool: null,
            color: null,
            size: null
          };
          this.remoteAnnotations.set(participantId, remoteState);
        }

        // 检查是否是新的绘制开始
        if (!remoteState.isDrawing && isDrawing || 
            remoteState.tool !== annotationData.tool ||
            remoteState.color !== annotationData.color ||
            remoteState.size !== annotationData.size) {
          // 开始新的路径
          this.annotationCtx.beginPath();
          this.annotationCtx.moveTo(annotationData.lastX, annotationData.lastY);
          remoteState.tool = annotationData.tool;
          remoteState.color = annotationData.color;
          remoteState.size = annotationData.size;
        }

        // 绘制线段
        if (isDrawing) {
          this.annotationCtx.lineTo(annotationData.x, annotationData.y);
          this.annotationCtx.stroke();

          // 更新远程参与者的绘制状态
          remoteState.lastX = annotationData.x;
          remoteState.lastY = annotationData.y;
        }

        // 更新远程参与者的绘制状态
        remoteState.isDrawing = isDrawing;
      } else if (annotationData.type === 'shape') {
        this.annotationCtx.globalAlpha = 1;
        this.annotationCtx.lineWidth = annotationData.size;
        this.annotationCtx.strokeStyle = annotationData.color;
        this.annotationCtx.lineCap = 'round';
        this.annotationCtx.lineJoin = 'round';

        if (annotationData.tool === 'rectangle') {
          this.annotationCtx.strokeRect(annotationData.startX, annotationData.startY, annotationData.endX - annotationData.startX, annotationData.endY - annotationData.startY);
        } else if (annotationData.tool === 'circle') {
          this.annotationCtx.beginPath();
          this.annotationCtx.arc(annotationData.centerX, annotationData.centerY, annotationData.radius, 0, Math.PI * 2);
          this.annotationCtx.stroke();
        } else if (annotationData.tool === 'arrow') {
          const headLength = 15;
          const angle = Math.atan2(annotationData.endY - annotationData.startY, annotationData.endX - annotationData.startX);

          this.annotationCtx.beginPath();
          this.annotationCtx.moveTo(annotationData.startX, annotationData.startY);
          this.annotationCtx.lineTo(annotationData.endX, annotationData.endY);
          this.annotationCtx.stroke();

          this.annotationCtx.beginPath();
          this.annotationCtx.moveTo(annotationData.endX, annotationData.endY);
          this.annotationCtx.lineTo(annotationData.endX - headLength * Math.cos(angle - Math.PI / 6), annotationData.endY - headLength * Math.sin(angle - Math.PI / 6));
          this.annotationCtx.lineTo(annotationData.endX - headLength * Math.cos(angle + Math.PI / 6), annotationData.endY - headLength * Math.sin(angle + Math.PI / 6));
          this.annotationCtx.closePath();
          this.annotationCtx.fillStyle = annotationData.color;
          this.annotationCtx.fill();
        }
      }

      this.saveAnnotationState();
    },

    sendAnnotationSyncState(targetParticipantId = null) {
      if (!this.room || this.isDisconnected) return;

      const syncData = {
        type: 'annotation',
        participantId: this.localParticipantId,
        participantName: this.getDisplayNameById(this.localParticipantId),
        timestamp: Date.now(),
        data: {
          type: 'sync-state',
          history: this.annotationHistory,
          historyIndex: this.annotationHistoryIndex
        }
      };

      try {
        if (targetParticipantId) {
          // 发送给特定参与者
          const participant = this.room.getParticipantById(targetParticipantId);
          if (participant) {
            this.room.localParticipant.publishData(
              new TextEncoder().encode(JSON.stringify(syncData)),
              { reliable: true, destination: participant }
            );
          }
        } else {
          // 广播给所有参与者
          this.room.localParticipant.publishData(
            new TextEncoder().encode(JSON.stringify(syncData)),
            { reliable: true }
          );
        }
        console.log('📤 发送批注状态同步，历史记录长度:', this.annotationHistory.length);
      } catch (error) {
        console.error('发送批注同步状态失败:', error);
      }
    },

    requestAnnotationSync() {
      if (!this.room || this.isDisconnected) return;

      const syncRequest = {
        type: 'annotation',
        participantId: this.localParticipantId,
        participantName: this.getDisplayNameById(this.localParticipantId),
        timestamp: Date.now(),
        data: {
          type: 'request-sync'
        }
      };

      try {
        this.room.localParticipant.publishData(
          new TextEncoder().encode(JSON.stringify(syncRequest)),
          { reliable: true }
        );
        console.log('📥 请求批注状态同步');
      } catch (error) {
        console.error('发送同步请求失败:', error);
      }
    },

    // 获取显示名称的方法，需要从父组件传递或实现
    getDisplayNameById(participantId) {
      // 这里可以从父组件传递一个方法，或者默认返回 participantId
      return participantId;
    }
  }
};
</script>

<style scoped>
/* 批注根容器 */
.annotation-root {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

/* 批注画布样式 */
.annotation-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 10;
}

.annotation-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 11;
  pointer-events: auto;
  background: transparent;
  cursor: crosshair;
}

.annotation-canvas.fullscreen-canvas {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1000;
}

/* 批注工具栏样式 */
.annotation-toolbar {
  position: absolute;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(30, 30, 30, 0.95);
  border-radius: 12px;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 1001;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
}

.annotation-toolbar.collapsed {
  padding: 8px;
  min-width: 52px;
  justify-content: center;
}

.annotation-toolbar .collapse-only {
  display: flex;
  align-items: center;
  justify-content: center;
}

.annotation-toolbar .toolbar-content {
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
}

.annotation-toolbar .collapse-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.annotation-tool-group,
.annotation-color-group,
.annotation-size-group,
.annotation-action-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.annotation-divider {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.2);
}

.annotation-tool-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.annotation-tool-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.annotation-tool-btn.active {
  background: #3b82f6;
  color: #fff;
}

.annotation-color-btn {
  width: 24px;
  height: 24px;
  border: 2px solid transparent;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
}

.annotation-color-btn:hover {
  transform: scale(1.15);
  border-color: rgba(255, 255, 255, 0.5);
}

.annotation-color-btn.active {
  border-color: #fff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.5);
}

.annotation-size-btn {
  width: 32px;
  height: 32px;
  border: none;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.annotation-size-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.annotation-size-btn.active {
  background: rgba(59, 130, 246, 0.3);
}

.size-dot {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
}

.annotation-action-btn {
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.annotation-action-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
}

.annotation-action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.annotation-action-btn.close-btn:hover {
  background: rgba(239, 68, 68, 0.3);
  color: #ef4444;
}

/* 正在批注的用户提示 */
.annotating-users-hint {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(30, 30, 30, 0.95);
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 12px;
  z-index: 15;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .annotation-toolbar {
    padding: 6px 12px;
    gap: 8px;
    flex-wrap: wrap;
    max-width: 90%;
    justify-content: center;
  }

  .annotation-tool-btn,
  .annotation-action-btn {
    width: 32px;
    height: 32px;
  }

  .annotation-color-btn {
    width: 20px;
    height: 20px;
  }

  .annotation-size-btn {
    width: 28px;
    height: 28px;
  }

  .annotating-users-hint {
    top: 60px;
    right: 12px;
    font-size: 11px;
    padding: 4px 8px;
    max-width: 200px;
  }
}
</style>