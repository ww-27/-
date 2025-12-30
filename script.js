// 页面管理
const totalPages = 13;
let currentPage = 1;
let soundEnabled = true;

// 物种数据
const speciesData = [
    { id: 1, name: "美洲虎", icon: "🐆", 
      desc: "亚马逊雨林最大的猫科动物，顶级掠食者，维持生态平衡的关键物种。" },
    { id: 2, name: "金刚鹦鹉", icon: "🦜", 
      desc: "色彩鲜艳的大型鹦鹉，雨林种子传播者，对植物繁殖至关重要。" },
    { id: 3, name: "树懒", icon: "🦥", 
      desc: "行动缓慢的哺乳动物，身上共生藻类，形成独特的微生态系统。" },
    { id: 4, name: "箭毒蛙", icon: "🐸", 
      desc: "色彩鲜艳的小型蛙类，皮肤毒素可用于医疗研究，生物多样性指标。" },
    { id: 5, name: "巨嘴鸟", icon: "🐦", 
      desc: "以巨大嘴喙闻名的鸟类，帮助传播大型果实种子。" },
    { id: 6, name: "水豚", icon: "🐹", 
      desc: "世界上最大的啮齿动物，水陆两栖，生态系统的关键物种。" },
    { id: 7, name: "粉红海豚", icon: "🐬", 
      desc: "亚马逊河特有的淡水海豚，河流生态健康的重要指示物种。" },
    { id: 8, name: "食人鱼", icon: "🐟", 
      desc: "凶猛的水生掠食者，维持河流生态平衡，清除弱病个体。" },
    { id: 9, name: "蟒蛇", icon: "🐍", 
      desc: "大型蛇类，控制小型哺乳动物数量，生态链重要环节。" }
];

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化进度条
    updateProgressBar();
    
    // 初始化物种网格
    initSpeciesGrid();
    
    // 初始化比较滑块
    initComparisonSliders();
    
    // 音效控制
    document.getElementById('soundControl').addEventListener('click', toggleSound);
    
    // 页面点击事件
    document.querySelectorAll('.page').forEach(page => {
        page.addEventListener('click', function(e) {
            if (currentPage === 1 && !e.target.closest('.next-btn') && !e.target.closest('.nav-btn')) {
                nextPage();
            }
        });
    });
    
    // 触发特定页面动画
    setupPageAnimations();
    
    // 初始化多米诺交互
    setupDominoInteraction();
    
    // 初始化分享弹窗功能
    setupShareModal();
});

// 初始化物种网格
function initSpeciesGrid() {
    const speciesGrid = document.getElementById('speciesGrid');
    speciesGrid.innerHTML = '';
    
    speciesData.forEach(species => {
        const item = document.createElement('div');
        item.className = 'species-item';
        item.innerHTML = `
            <div class="species-icon">${species.icon}</div>
            <div class="species-name">${species.name}</div>
        `;
        item.addEventListener('click', () => showSpeciesInfo(species));
        speciesGrid.appendChild(item);
    });
}

// 初始化比较滑块
function initComparisonSliders() {
    // 生机页面滑块
    initSlider('lifeComparisonAfter', 'lifeSliderHandle', 50);
    
    // 危机页面滑块
    initSlider('crisisComparisonAfter', 'crisisSliderHandle', 50);
}

function initSlider(afterId, handleId, initialWidth) {
    const sliderContainer = document.getElementById(afterId).parentElement;
    const after = document.getElementById(afterId);
    const handle = document.getElementById(handleId);
    
    after.style.width = initialWidth + '%';
    handle.style.left = initialWidth + '%';
    
    let isDragging = false;
    
    handle.addEventListener('mousedown', startDrag);
    handle.addEventListener('touchstart', startDrag);
    
    function startDrag(e) {
        e.preventDefault();
        isDragging = true;
        document.addEventListener('mousemove', drag);
        document.addEventListener('touchmove', drag);
        document.addEventListener('mouseup', stopDrag);
        document.addEventListener('touchend', stopDrag);
    }
    
    function drag(e) {
        if (!isDragging) return;
        
        e.preventDefault();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const rect = sliderContainer.getBoundingClientRect();
        let x = clientX - rect.left;
        
        // 限制在滑块范围内
        x = Math.max(0, Math.min(x, rect.width));
        
        // 计算百分比
        const percent = (x / rect.width) * 100;
        
        // 更新位置
        after.style.width = percent + '%';
        handle.style.left = percent + '%';
    }
    
    function stopDrag() {
        isDragging = false;
        document.removeEventListener('mousemove', drag);
        document.removeEventListener('touchmove', drag);
        document.removeEventListener('mouseup', stopDrag);
        document.removeEventListener('touchend', stopDrag);
    }
}

// 初始化多米诺交互 - 悬停触发
function setupDominoInteraction() {
    // 为每个多米诺骨牌添加悬停触发效果
    const dominos = document.querySelectorAll('.domino-piece');
    
    dominos.forEach((domino, index) => {
        // 移除之前的点击事件，改为悬停事件
        domino.addEventListener('mouseenter', function() {
            if (!this.classList.contains('fallen')) {
                // 当前骨牌倒下
                this.classList.add('fallen');
                this.style.transform = 'rotate(90deg)';
                this.style.transition = 'transform 0.3s ease';
                
                // 播放音效
                playSound('falling');
                
                // 触发连锁反应
                setTimeout(() => {
                    for (let i = index + 1; i < dominos.length; i++) {
                        setTimeout(() => {
                            const nextDomino = dominos[i];
                            if (nextDomino && !nextDomino.classList.contains('fallen')) {
                                nextDomino.classList.add('fallen');
                                nextDomino.style.transform = 'rotate(90deg)';
                                nextDomino.style.transition = 'transform 0.3s ease';
                            }
                        }, (i - index) * 200);
                    }
                }, 300);
            }
        });
    });
}

// 重置多米诺骨牌
function resetDominoes() {
    playSound('click');
    const dominos = document.querySelectorAll('.domino-piece');
    
    dominos.forEach((domino, index) => {
        setTimeout(() => {
            domino.classList.remove('fallen');
            domino.style.transform = 'rotate(0deg)';
            domino.style.transition = 'transform 0.5s ease';
        }, index * 100);
    });
}

// 显示物种信息
function showSpeciesInfo(species) {
    playSound('click');
    
    // 移除所有激活状态
    document.querySelectorAll('.species-item').forEach(item => {
        item.classList.remove('active');
    });
    
    // 激活当前物种
    const activeItem = document.querySelector(`.species-item:nth-child(${species.id})`);
    if (activeItem) {
        activeItem.classList.add('active');
    }
    
    // 更新信息面板
    const infoPanel = document.getElementById('speciesInfoPanel');
    const infoTitle = document.getElementById('speciesInfoTitle');
    const infoDesc = document.getElementById('speciesInfoDesc');
    
    infoTitle.textContent = species.name;
    infoDesc.textContent = species.desc;
    infoPanel.classList.add('show');
}

// 显示生机页面
function showLifePage() {
    playSound('click');
    goToPage('5-1');
}

// 显示危机页面
function showCrisisPage() {
    playSound('click');
    goToPage('5-2');
}

// 显示危机根源页面
function showCrisisRoots() {
    playSound('click');
    goToPage(6); // 跳转到危机现场页面
}

// 设置页面动画
function setupPageAnimations() {
    // P11的嫩芽生长
    const sprout = document.querySelector('.sprout');
    if (sprout) {
        setTimeout(() => {
            sprout.style.animationPlayState = 'running';
        }, 1000);
    }
    
    // 自动触发多米诺效应
    if (currentPage === 10) {
        setTimeout(() => {
            // 重置所有骨牌
            resetDominoes();
        }, 500);
    }
}

// 初始化分享弹窗功能
function setupShareModal() {
    const copyBtn = document.getElementById('copyBtn');
    const shareLink = document.getElementById('shareLink');
    
    copyBtn.addEventListener('click', function() {
        // 复制链接到剪贴板
        const tempInput = document.createElement('input');
        tempInput.value = shareLink.textContent;
        document.body.appendChild(tempInput);
        tempInput.select();
        tempInput.setSelectionRange(0, 99999); // 对于移动设备
        
        try {
            const successful = document.execCommand('copy');
            if (successful) {
                // 显示复制成功反馈
                copyBtn.innerHTML = '<i class="fas fa-check"></i> 已复制';
                copyBtn.classList.add('copied');
                
                setTimeout(() => {
                    copyBtn.innerHTML = '<i class="far fa-copy"></i> 复制链接';
                    copyBtn.classList.remove('copied');
                }, 2000);
                
                playSound('click');
            }
        } catch (err) {
            console.log('复制失败: ', err);
        }
        
        document.body.removeChild(tempInput);
    });
}

// 打开分享弹窗
function openShareModal() {
    playSound('click');
    const shareModal = document.getElementById('shareModal');
    shareModal.classList.add('active');
    
    // 防止页面滚动
    document.body.style.overflow = 'hidden';
}

// 关闭分享弹窗
function closeShareModal() {
    playSound('click');
    const shareModal = document.getElementById('shareModal');
    shareModal.classList.remove('active');
    
    // 恢复页面滚动
    document.body.style.overflow = 'auto';
}

// 更新进度条
function updateProgressBar() {
    const progress = (currentPage / totalPages) * 100;
    document.getElementById('progressBar').style.width = `${progress}%`;
}

// 切换到下一页
function nextPage() {
    if (currentPage < totalPages) {
        playSound('click');
        goToPage(currentPage + 1);
    }
}

// 切换到上一页
function prevPage() {
    if (currentPage > 1) {
        playSound('click');
        goToPage(currentPage - 1);
    }
}

// 直接跳转到指定页面（优化版，无黑屏）
function goToPage(pageNum) {
    if (pageNum === currentPage) return;
    
    // 临时禁用所有页面的过渡效果
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('instant-transition');
    });
    
    // 隐藏当前页面
    const currentPageElem = document.getElementById(`page${currentPage}`);
    if (currentPageElem) {
        currentPageElem.classList.remove('active');
        if (typeof pageNum === 'number') {
            currentPageElem.classList.add(pageNum > currentPage ? 'previous' : 'next');
        }
    }
    
    // 更新页码（处理带"-"的页面编号）
    if (typeof pageNum === 'string' && pageNum.includes('-')) {
        // 这是子页面，如"5-1"
        currentPage = pageNum;
    } else {
        currentPage = pageNum;
    }
    
    // 显示目标页面
    const targetPageElem = document.getElementById(`page${pageNum}`);
    if (targetPageElem) {
        targetPageElem.classList.remove('previous', 'next');
        targetPageElem.classList.add('active');
    }
    
    // 恢复过渡效果
    setTimeout(() => {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('instant-transition');
        });
    }, 50);
    
    // 更新进度条（仅对主页面）
    if (typeof pageNum === 'number') {
        updateProgressBar();
    }
    
    // 触发页面特定效果
    if (pageNum === 10 || pageNum === '5-1' || pageNum === '5-2') {
        // 重置多米诺状态
        if (pageNum === 10) {
            setTimeout(() => {
                // 重新初始化多米诺交互
                setupDominoInteraction();
            }, 100);
        }
        
        // 重新初始化滑块
        setTimeout(() => {
            initComparisonSliders();
        }, 100);
    }
    
    if (pageNum === 11) {
        const sprout = document.querySelector('.sprout');
        if (sprout) {
            sprout.style.animation = 'none';
            setTimeout(() => {
                sprout.style.animation = 'sprout-grow 2s forwards';
            }, 10);
        }
    }
    
    // 确保分享弹窗已关闭
    closeShareModal();
}

// 重新开始旅程（优化版，无黑屏）
function restartJourney() {
    playSound('click');
    
    // 关闭分享弹窗
    closeShareModal();
    
    // 临时禁用过渡效果
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('instant-transition');
    });
    
    // 隐藏当前页面
    const currentPageElem = document.getElementById(`page${currentPage}`);
    if (currentPageElem) {
        currentPageElem.classList.remove('active');
        currentPageElem.classList.add('next');
    }
    
    // 重置到第一页
    currentPage = 1;
    
    // 显示第一页
    const firstPageElem = document.getElementById(`page1`);
    if (firstPageElem) {
        firstPageElem.classList.remove('previous', 'next');
        firstPageElem.classList.add('active');
    }
    
    // 恢复过渡效果
    setTimeout(() => {
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('instant-transition');
        });
    }, 50);
    
    // 更新进度条
    updateProgressBar();
    
    // 重置多米诺骨牌
    resetDominoes();
}

// 音效管理
function playSound(type) {
    if (!soundEnabled) return;
    console.log(`播放音效: ${type}`);
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    const soundIcon = document.querySelector('#soundControl i');
    
    if (soundEnabled) {
        soundIcon.className = 'fas fa-volume-up';
        playSound('toggle');
    } else {
        soundIcon.className = 'fas fa-volume-mute';
    }
}

// 键盘导航支持
document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        nextPage();
        e.preventDefault();
    } else if (e.key === 'ArrowLeft') {
        prevPage();
        e.preventDefault();
    } else if (e.key === 'Home') {
        goToPage(1);
        e.preventDefault();
    } else if (e.key === 'End') {
        goToPage(totalPages);
        e.preventDefault();
    } else if (e.key >= '1' && e.key <= '9') {
        const pageNum = parseInt(e.key);
        if (pageNum <= totalPages) {
            goToPage(pageNum);
            e.preventDefault();
        }
    } else if (e.key === 'Escape') {
        closeShareModal();
        e.preventDefault();
    }
});

// 触摸滑动支持
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
}, false);

document.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
}, false);

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartX - touchEndX;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // 向左滑动，下一页
            nextPage();
        } else {
            // 向右滑动，上一页
            prevPage();
        }
    }
}

// 点击弹窗外部关闭弹窗
document.getElementById('shareModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeShareModal();
    }
});
