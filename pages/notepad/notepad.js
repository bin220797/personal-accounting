// pages/notepad/notepad.js
const app = getApp();

Page({
  data: {
    notes: [],
    filteredNotes: [],
    searchText: '',
    showModal: false,
    editingNote: false,
    currentNote: {
      id: '',
      title: '',
      content: '',
      date: ''
    }
  },
  
  onLoad() {
    this.loadNotes();
  },
  
  onShow() {
    this.loadNotes();
  },
  
  // 加载笔记
  loadNotes() {
    // 获取用户ID
    const userId = app.getUserId();
    
    // 显示加载中提示
    wx.showLoading({
      title: '加载中...',
    });
    
    // 先从云端获取最新数据
    wx.request({
      url: 'https://ybt0xffyoe.sealoshzh.site/getNotes',
      method: 'POST',
      data: { openid: userId },
      success: res => {
        console.log('从云端获取笔记成功:', res);
        if (res.data.code === 0 && res.data.data) {
          // 云端数据获取成功，更新本地存储
          const cloudNotes = res.data.data;
          wx.setStorageSync(`notes_${userId}`, cloudNotes);
          console.log('云端笔记已更新到本地存储');
        }
      },
      fail: err => {
        console.error('从云端获取笔记失败:', err);
        // 云端获取失败，继续使用本地数据
      },
      complete: () => {
        // 获取当前登录用户的笔记
        const notes = this.getUserNotes();
        this.setData({
          notes: notes,
          filteredNotes: notes
        });
        
        // 隐藏加载中提示
        wx.hideLoading();
      }
    });
  },
  
  // 获取用户笔记（与用户关联）
  getUserNotes() {
    // 使用统一的用户ID获取方式
    const userId = app.getUserId();
    // 从本地存储获取当前用户的笔记
    return wx.getStorageSync(`notes_${userId}`) || [];
  },
  
  // 获取测试数据
  getTestNotes() {
    return [
      {
        id: 'test-1',
        title: '测试笔记1',
        content: '这是一条测试笔记，用于演示记事本功能。您可以添加、编辑和删除笔记。',
        date: '2026-01-17',
        createTime: Date.now()
      },
      {
        id: 'test-2',
        title: '测试笔记2',
        content: '登录后可以保存您自己的笔记，退出后将显示测试数据。',
        date: '2026-01-17',
        createTime: Date.now()
      }
    ];
  },
  
  // 保存用户笔记
  saveUserNotes(notes) {
    // 使用统一的用户ID获取方式
    const userId = app.getUserId();
    // 每个用户的笔记单独保存到一个key中
    wx.setStorageSync(`notes_${userId}`, notes);
  },
  
  // 显示笔记模态框
  showNoteModal() {
    this.setData({
      showModal: true,
      editingNote: false,
      currentNote: {
        id: Date.now().toString(),
        title: '',
        content: '',
        date: this.getTodayDate()
      }
    });
  },
  
  // 隐藏笔记模态框
  hideNoteModal() {
    this.setData({
      showModal: false
    });
  },
  
  // 输入标题
  inputTitle(e) {
    this.setData({
      'currentNote.title': e.detail.value
    });
  },
  
  // 输入内容
  inputContent(e) {
    this.setData({
      'currentNote.content': e.detail.value
    });
  },
  
  // 保存笔记
  saveNote() {
    const { currentNote, editingNote, notes } = this.data;
    
    if (!currentNote.content.trim()) {
      wx.showToast({
        title: '笔记内容不能为空',
        icon: 'none'
      });
      return;
    }
    
    let updatedNotes;
    
    if (editingNote) {
      // 编辑现有笔记
      updatedNotes = notes.map(note => {
        if (note.id === currentNote.id) {
          return currentNote;
        }
        return note;
      });
    } else {
      // 添加新笔记
      currentNote.createTime = Date.now();
      updatedNotes = [currentNote, ...notes];
    }
    
    // 保存到用户数据（本地存储）
    this.saveUserNotes(updatedNotes);
    
    // 保存到云端（使用wx.request调用Laf云函数）
    const userId = app.getUserId();
    // 只保存当前操作的笔记，而不是所有笔记
    const noteToSave = editingNote ? currentNote : updatedNotes[0];
    wx.request({
      url: 'https://ybt0xffyoe.sealoshzh.site/saveNote',
      method: 'POST',
      data: {
        note: {
          ...noteToSave,
          openid: userId
        }
      },
      success: res => {
        console.log('笔记保存到云端成功:', res);
      },
      fail: err => {
        console.error('笔记保存到云端失败:', err);
        // 云端保存失败不影响本地保存，只记录日志
      }
    });
    
    // 更新页面数据
    this.setData({
      notes: updatedNotes,
      filteredNotes: updatedNotes,
      showModal: false
    });
    
    wx.showToast({
      title: editingNote ? '编辑成功' : '添加成功',
      icon: 'success'
    });
  },
  
  // 查看笔记详情
  viewNote(e) {
    const id = e.currentTarget.dataset.id;
    const note = this.data.notes.find(note => note.id === id);
    if (note) {
      wx.showModal({
        title: note.title || '无标题',
        content: note.content,
        showCancel: true,
        confirmText: '编辑',
        cancelText: '关闭',
        success: (res) => {
          if (res.confirm) {
            this.editNote(e);
          }
        }
      });
    }
  },
  
  // 编辑笔记
  editNote(e) {
    const id = e.currentTarget.dataset.id;
    const note = this.data.notes.find(note => note.id === id);
    if (note) {
      this.setData({
        showModal: true,
        editingNote: true,
        currentNote: { ...note }
      });
    }
  },
  
  // 删除笔记
  deleteNote(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '提示',
      content: '确定要删除这条笔记吗？',
      success: (res) => {
        if (res.confirm) {
          let updatedNotes = this.data.notes.filter(note => note.id !== id);
          // 保存到用户数据
          this.saveUserNotes(updatedNotes);
          // 更新页面数据
          this.setData({
            notes: updatedNotes,
            filteredNotes: updatedNotes
          });
          wx.showToast({
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  },
  
  // 获取今天日期
  getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  },
  
  // 输入搜索文本（实时搜索）
  inputSearch(e) {
    const searchText = e.detail.value;
    this.setData({
      searchText: searchText
    });
    
    // 执行实时搜索
    this.searchNotes();
  },
  
  // 执行搜索
  searchNotes() {
    const { notes, searchText } = this.data;
    
    if (!searchText.trim()) {
      this.setData({
        filteredNotes: notes
      });
      return;
    }
    
    // 模糊搜索，匹配标题和内容
    const filteredNotes = notes.filter(note => {
      const titleMatch = note.title.toLowerCase().includes(searchText.toLowerCase());
      const contentMatch = note.content.toLowerCase().includes(searchText.toLowerCase());
      return titleMatch || contentMatch;
    });
    
    this.setData({
      filteredNotes: filteredNotes
    });
  },
  
  // 清除搜索
  clearSearch() {
    this.setData({
      searchText: '',
      filteredNotes: this.data.notes
    });
  }
})