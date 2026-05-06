document.addEventListener('DOMContentLoaded', () => {
    // ================= 数据与状态 (禁止使用localStorage) =================
    let currentUser = null;
    let currentTranslator = null;
    let appointments = [
        { id: 'APT1001', serviceType: '政务翻译', langPair: '英译中', date: '2025-01-20', location: '北京市朝阳区建国路88号', phone: '138****1234', description: '政府合作备忘录翻译', urgency: '紧急', status: 'pending', userName: '张先生', createdAt: new Date(Date.now() - 3600000).toISOString(), reply: '' },
        { id: 'APT1002', serviceType: '生活翻译', langPair: '日译中', date: '2025-01-22', location: '上海市浦东新区世纪大道1号', phone: '139****5678', description: '陪同日本客户参观展馆', urgency: '普通', status: 'processing', userName: '李女士', createdAt: new Date(Date.now() - 7200000).toISOString(), reply: '' },
        { id: 'APT1003', serviceType: '法律援助翻译', langPair: '法译中', date: '2025-01-18', location: '广州市天河区体育西路55号', phone: '137****9012', description: '法国贸易合同翻译', urgency: '特急', status: 'completed', userName: '王先生', createdAt: new Date(Date.now() - 86400000).toISOString(), reply: '已发送至您的邮箱，请查收。' }
    ];
    let appointmentIdCounter = 1003;

    // ================= DOM 引用 =================
    const els = {
        navbar: document.getElementById('navbar'),
        navLinks: document.querySelectorAll('.nav-link'),
        btnLoginNav: document.getElementById('btn-login-nav'),
        btnDashNav: document.getElementById('btn-dashboard-nav'),
        logoBtn: document.getElementById('logo-btn'),
        heroCta: document.getElementById('hero-cta-btn'),
        serviceCards: document.querySelectorAll('.service-card'),
        loginTabs: document.querySelectorAll('.login-tab'),
        formUserLogin: document.getElementById('form-user-login'),
        formTransLogin: document.getElementById('form-translator-login'),
        formAppointment: document.getElementById('form-appointment'),
        userAppList: document.getElementById('user-appointment-list'),
        transNotifList: document.getElementById('trans-notification-list'),
        replyModal: document.getElementById('reply-modal'),
        modalContent: document.getElementById('modal-content'),
        btnCloseModal: document.getElementById('btn-close-modal'),
        toast: document.getElementById('toast'),
        btnUserLogout: document.getElementById('btn-user-logout'),
        btnTransLogout: document.getElementById('btn-trans-logout'),
        serviceOptions: document.querySelectorAll('.service-type-option'),
        linkUserReg: document.getElementById('link-user-register'),
        linkTransApply: document.getElementById('link-trans-apply')
    };

    // ================= 页面切换逻辑 =================
    function showPage(pageId) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        els.navLinks.forEach(n => n.classList.remove('active'));
        
        const page = document.getElementById(`page-${pageId}`);
        if (page) page.classList.add('active');

        if (pageId === 'home') els.navLinks[0].classList.add('active');
        if (pageId === 'services') els.navLinks[1].classList.add('active');
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        if (pageId === 'user-dashboard') renderUserAppointments();
        if (pageId === 'translator-dashboard') renderTranslatorDashboard();
    }

    function updateNavUI() {
        const isLogged = !!currentUser || !!currentTranslator;
        els.btnLoginNav.style.display = isLogged ? 'none' : 'inline-block';
        els.btnDashNav.style.display = isLogged ? 'inline-block' : 'none';
        els.btnDashNav.textContent = currentUser ? '我的面板' : '翻译工作台';
    }

    // ================= 事件绑定 (全部使用 addEventListener) =================
    // 导航滚动
    window.addEventListener('scroll', () => {
        els.navbar.classList.toggle('scrolled', window.scrollY > 10);
    });

    // 导航点击
    els.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (e.target.id === 'btn-dashboard-nav' || e.target.id === 'btn-login-nav') return;
            const page = e.target.dataset.page;
            if (page) showPage(page);
        });
    });

    els.logoBtn.addEventListener('click', () => showPage('home'));
    els.heroCta.addEventListener('click', () => showPage('login'));
    els.btnLoginNav.addEventListener('click', () => showPage('login'));
    els.btnDashNav.addEventListener('click', () => {
        if (currentUser) showPage('user-dashboard');
        else if (currentTranslator) showPage('translator-dashboard');
    });

    // 服务卡片点击跳转登录
    els.serviceCards.forEach(card => {
        card.addEventListener('click', () => showPage('login'));
    });

    // 登录Tab切换
    els.loginTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            els.loginTabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.login-form').forEach(f => f.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.role === 'user' ? 'form-user-login' : 'form-translator-login').classList.add('active');
        });
    });

    // 登录表单提交
    els.formUserLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('user-username').value;
        if (name) {
            currentUser = { name, type: 'user' };
            updateNavUI();
            showToast(`欢迎回来，${name}！`, 'success');
            document.getElementById('user-name-display').textContent = name;
            document.getElementById('user-avatar').textContent = name.charAt(0);
            showPage('user-dashboard');
            els.formUserLogin.reset();
        }
    });

    els.formTransLogin.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('trans-username').value;
        const langSelect = document.getElementById('trans-lang');
        const langText = langSelect.options[langSelect.selectedIndex].text;
        if (name) {
            currentTranslator = { name, type: 'translator', lang: langText };
            updateNavUI();
            showToast(`欢迎回来，${name}！`, 'success');
            document.getElementById('trans-name-display').textContent = name;
            document.getElementById('trans-lang-display').textContent = langText;
            document.getElementById('trans-avatar').textContent = name.charAt(0);
            showPage('translator-dashboard');
            els.formTransLogin.reset();
        }
    });

    // 注册/申请链接拦截
    [els.linkUserReg, els.linkTransApply].forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('请联系管理员开通账号或申请资质', 'info');
        });
    });

    // 退出登录
    els.btnUserLogout.addEventListener('click', handleLogout);
    els.btnTransLogout.addEventListener('click', handleLogout);
    function handleLogout() {
        currentUser = null;
        currentTranslator = null;
        updateNavUI();
        showToast('已安全退出登录', 'info');
        showPage('home');
    }

    // 服务类型选择
    els.serviceOptions.forEach(opt => {
        opt.addEventListener('click', () => {
            els.serviceOptions.forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            document.getElementById('service-type-input').value = opt.dataset.value;
        });
    });

    // 设置日期最小值为今天
    document.getElementById('appt-date').setAttribute('min', new Date().toISOString().split('T')[0]);

    // 预约表单提交
    els.formAppointment.addEventListener('submit', (e) => {
        e.preventDefault();
        const type = document.getElementById('service-type-input').value;
        if (!type) { showToast('请选择服务类型', 'error'); return; }

        appointmentIdCounter++;
        appointments.unshift({
            id: 'APT' + appointmentIdCounter,
            serviceType: type,
            langPair: document.getElementById('appt-lang').value,
            date: document.getElementById('appt-date').value,
            location: document.getElementById('appt-location').value,
            phone: document.getElementById('appt-phone').value,
            description: document.getElementById('appt-desc').value,
            urgency: document.getElementById('appt-urgency').value,
            status: 'pending',
            userName: currentUser.name,
            createdAt: new Date().toISOString(),
            reply: ''
        });

        showToast('✅ 预约提交成功！翻译人员将尽快处理', 'success');
        els.formAppointment.reset();
        els.serviceOptions.forEach(o => o.classList.remove('selected'));
        renderUserAppointments();
    });

    // ================= 渲染逻辑 =================
    function renderUserAppointments() {
        const myAppts = appointments.filter(a => a.userName === currentUser?.name);
        els.userAppList.innerHTML = myAppts.length ? myAppts.map(a => {
            const icons = { '政务翻译': '🏛️', '生活翻译': '🌍', '法律援助翻译': '⚖️' };
            const statusMap = { pending: ['status-pending', 'badge-pending', '待处理'], processing: ['status-processing', 'badge-processing', '处理中'], completed: ['status-completed', 'badge-completed', '已完成'] };
            const [sClass, bClass, sText] = statusMap[a.status];
            return `<div class="appointment-item ${sClass} slide-in">
                <div class="appt-icon">${icons[a.serviceType] || '📋'}</div>
                <div class="appt-details">
                    <h4>${a.id} - ${a.serviceType}</h4>
                    <p>${a.langPair} | ${a.description.substring(0, 50)}...</p>
                    <div class="appt-meta"><span>📍 ${a.location}</span><span>📅 ${a.date}</span><span>⏰ ${a.urgency}</span></div>
                </div>
                <span class="status-badge ${bClass}">${sText}</span>
                ${a.reply ? `<div class="reply-message" style="max-width:300px;">💬 ${a.reply.substring(0, 30)}...</div>` : ''}
            </div>`;
        }).join('') : `<div class="empty-state"><div class="icon">📭</div><h3>暂无预约记录</h3><p>提交您的第一个翻译预约吧！</p></div>`;
    }

    function renderTranslatorDashboard() {
        const pending = appointments.filter(a => a.status === 'pending').length;
        document.getElementById('stat-pending').textContent = pending;
        document.getElementById('stat-processing').textContent = appointments.filter(a => a.status === 'processing').length;
        document.getElementById('stat-completed').textContent = appointments.filter(a => a.status === 'completed').length;
        document.getElementById('stat-total').textContent = appointments.length;

        els.transNotifList.innerHTML = appointments.length ? appointments.map(a => {
            const icons = { '政务翻译': '🏛️', '生活翻译': '🌍', '法律援助翻译': '⚖️' };
            const statusMap = { pending: ['badge-pending', '待处理'], processing: ['badge-processing', '处理中'], completed: ['badge-completed', '已完成'] };
            const [bClass, sText] = statusMap[a.status];
            const isNew = a.status === 'pending';
            return `<div class="notification-item ${a.status !== 'pending' ? 'handled' : ''} slide-in" data-id="${a.id}">
                <div class="notification-header">
                    <h4>${icons[a.serviceType]} ${a.id} - ${a.serviceType} ${isNew ? '<span class="new-badge">新</span>' : ''}</h4>
                    <span class="status-badge ${bClass}">${sText}</span>
                </div>
                <div class="notification-body">
                    <div class="info-item"><div class="label">预约用户</div><div class="value">${a.userName}</div></div>
                    <div class="info-item"><div class="label">翻译语种</div><div class="value">${a.langPair}</div></div>
                    <div class="info-item"><div class="label">服务地点</div><div class="value">📍 ${a.location}</div></div>
                    <div class="info-item"><div class="label">预约日期 / 紧急程度</div><div class="value">📅 ${a.date} | ⏰ ${a.urgency}</div></div>
                    <div class="info-item"><div class="label">联系电话</div><div class="value">📞 ${a.phone}</div></div>
                    <div class="info-item"><div class="label">提交时间</div><div class="value">${getTimeAgo(a.createdAt)}</div></div>
                    <div class="description"><strong>问题描述：</strong><br>${a.description}</div>
                </div>
                ${!a.reply && a.status !== 'completed' ? `<div class="notification-actions">
                    ${a.status === 'pending' ? `<button class="btn-accept action-accept">✅ 接受预约</button>` : ''}
                    <button class="btn-reject action-reply">💬 回复用户</button>
                    ${a.status !== 'pending' ? `<button class="btn-accept action-complete" style="background:#4285f4;">✅ 标记完成</button>` : ''}
                </div>` : ''}
                ${a.reply ? `<div class="reply-message">💬 已回复：${a.reply}</div>` : ''}
            </div>`;
        }).join('') : `<div class="empty-state"><div class="icon">📭</div><h3>暂无新通知</h3><p>当用户提交预约后，您将在这里收到通知</p></div>`;
    }

    // ================= 动态列表事件委托 =================
    els.transNotifList.addEventListener('click', (e) => {
        const item = e.target.closest('.notification-item');
        if (!item) return;
        const id = item.dataset.id;
        if (e.target.classList.contains('action-accept')) updateStatus(id, 'processing', '已接受，正在处理中');
        if (e.target.classList.contains('action-complete')) updateStatus(id, 'completed', '已标记为完成');
        if (e.target.classList.contains('action-reply')) openReplyModal(id);
    });

    function updateStatus(id, newStatus, msg) {
        const appt = appointments.find(a => a.id === id);
        if (appt) {
            appt.status = newStatus;
            renderTranslatorDashboard();
            showToast(`${id} ${msg}`, 'success');
        }
    }

    // ================= 模态框逻辑 =================
    function openReplyModal(id) {
        const appt = appointments.find(a => a.id === id);
        if (!appt) return;
        els.modalContent.innerHTML = `
            <div class="form-group"><label>回复用户 (${appt.userName})</label><textarea class="form-input reply-textarea" style="min-height:120px;">${appt.reply || ''}</textarea></div>
            <button class="btn-primary send-reply-btn">发送回复</button>`;
        els.replyModal.classList.add('active');
        
        els.replyModal.querySelector('.send-reply-btn').addEventListener('click', () => {
            const text = els.replyModal.querySelector('.reply-textarea').value;
            if (text && appt) {
                appt.reply = text;
                if (appt.status === 'pending') appt.status = 'processing';
                renderTranslatorDashboard();
                showToast('回复已发送', 'success');
                closeReplyModal();
            } else showToast('请输入回复内容', 'error');
        });
    }

    function closeReplyModal() {
        els.replyModal.classList.remove('active');
    }

    els.btnCloseModal.addEventListener('click', closeReplyModal);
    els.replyModal.addEventListener('click', (e) => { if (e.target === els.replyModal) closeReplyModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && els.replyModal.classList.contains('active')) closeReplyModal(); });

    // ================= 工具函数 =================
    function showToast(message, type = 'info') {
        els.toast.textContent = message;
        els.toast.className = `toast ${type}`;
        setTimeout(() => els.toast.classList.add('show'), 10);
        setTimeout(() => els.toast.classList.remove('show'), 3000);
    }

    function getTimeAgo(dateStr) {
        const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
        if (diff < 60) return '刚刚';
        if (diff < 3600) return Math.floor(diff / 60) + '分钟前';
        if (diff < 86400) return Math.floor(diff / 3600) + '小时前';
        return Math.floor(diff / 86400) + '天前';
    }
});
