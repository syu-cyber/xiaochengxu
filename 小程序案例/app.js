const STORAGE_KEY = "mini-program-cases";
const ADMIN_FLAG_KEY = "mini-program-admin";
const ADMIN_PASS = "atlas-2025";

// 生成唯一 ID 的辅助函数
function generateId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'id-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

const defaultCases = [
  {
    id: generateId(),
    name: "未来岛旗舰店 · 城域共创计划",
    city: "上海",
    storeType: "沉浸式零售",
    description:
      "通过小程序联动线下沉浸式空间，支持实时客流分析、预约分时段体验以及会员权益发放，实现科技体验与人文叙事的融合。",
    technologies: ["LBS", "3D 可视化", "会员中台"],
    coverImage:
      "https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=1200&q=80",
    miniProgramUrl: "https://weixin.qq.com/s/feature-futureisland",
  },
  {
    id: generateId(),
    name: "漫行书店 · 城市慢闪",
    city: "成都",
    storeType: "文化零售",
    description:
      "小程序内置城市漫步地图，结合线下城市漫闪店，实现「位置解锁阅读」，用户可现场扫码进入专属阅读空间。",
    technologies: ["定位打卡", "AR 导览", "用户成长体系"],
    coverImage:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
    miniProgramUrl: "https://weixin.qq.com/s/feature-walkbook",
  },
  {
    id: generateId(),
    name: "浮光茶社 · 城市共创",
    city: "深圳",
    storeType: "生活方式",
    description:
      "在小程序中同步线下茶社共创计划，用户可提前报名、投票茶饮配方，并在现场通过 NFC 兑换限定茶礼。",
    technologies: ["NFC", "票务签到", "社区运营"],
    coverImage:
      "https://images.unsplash.com/photo-1470246973918-29a93221c455?auto=format&fit=crop&w=1200&q=80",
    miniProgramUrl: "https://weixin.qq.com/s/feature-lighttea",
  },
  {
    id: generateId(),
    name: "出山咖啡 · 城市慢生活",
    city: "北京",
    storeType: "咖啡餐饮",
    description:
      "通过微信小程序短链快速打开，支持在线点单、会员积分、门店导航等功能，打造便捷的咖啡消费体验。",
    technologies: ["微信小程序", "在线点单", "会员系统"],
    coverImage:
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80",
    miniProgramUrl: "#小程序://出山咖啡/bCSag8qQ4vTxZ5t",
    qrcodeImage: "", // 可在此填入二维码图片链接
  },
];

let cases = loadCases();
let editingId = null;
let isAdmin = Boolean(localStorage.getItem(ADMIN_FLAG_KEY) === "true");

const cityFilter = document.querySelector("#cityFilter");
const typeFilter = document.querySelector("#typeFilter");
const keywordFilter = document.querySelector("#keywordFilter");
const caseGrid = document.querySelector("#caseGrid");
const caseCount = document.querySelector("#caseCount");
const emptyState = document.querySelector("#emptyState");
const caseTableBody = document.querySelector("#caseTableBody");
const exploreBtn = document.querySelector("#exploreBtn");
const addCaseBtn = document.querySelector("#addCaseBtn");
const consoleAddBtn = document.querySelector("#consoleAddBtn");
const adminLoginBtn = document.querySelector("#adminLoginBtn");
const consoleSection = document.querySelector(".console");
const adminBadge = document.querySelector("#adminBadge");

const caseModal = document.querySelector("#caseModal");
const caseForm = document.querySelector("#caseForm");
const modalTitle = document.querySelector("#modalTitle");
const closeModalBtn = document.querySelector("#closeModalBtn");
const cancelModalBtn = document.querySelector("#cancelModalBtn");

const authModal = document.querySelector("#authModal");
const authForm = document.querySelector("#authForm");
const closeAuthBtn = document.querySelector("#closeAuthBtn");
const cancelAuthBtn = document.querySelector("#cancelAuthBtn");
const authError = document.querySelector("#authError");

const qrcodeModal = document.querySelector("#qrcodeModal");
const closeQrcodeBtn = document.querySelector("#closeQrcodeBtn");
const qrcodeContainer = document.querySelector("#qrcodeContainer");
const qrcodeLinkText = document.querySelector("#qrcodeLinkText");
const copyLinkBtn = document.querySelector("#copyLinkBtn");
const openInWechatBtn = document.querySelector("#openInWechatBtn");

const caseCardTemplate = document.querySelector("#caseCardTemplate");

// 确保 DOM 完全加载后再初始化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  // DOM 已经加载完成
  init();
}

function init() {
  console.log("=== 初始化开始 ===");
  console.log("adminLoginBtn:", adminLoginBtn);
  console.log("authModal:", authModal);
  console.log("document.readyState:", document.readyState);
  
  // 检查关键元素是否存在
  if (!adminLoginBtn) {
    console.error("❌ 未找到管理员登录按钮 #adminLoginBtn");
    alert("错误：未找到管理员登录按钮，请检查 HTML 结构");
    return;
  }
  if (!authModal) {
    console.error("❌ 未找到认证对话框 #authModal");
    alert("错误：未找到认证对话框，请检查 HTML 结构");
    return;
  }
  
  console.log("✓ 所有关键元素已找到");
  
  populateFilters();
  renderCases();
  renderTable();
  bindEvents();
  updateAdminUI();
  
  console.log("=== 初始化完成 ===");
}

function loadCases() {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (!cached) return defaultCases;
  try {
    const parsed = JSON.parse(cached);
    return Array.isArray(parsed) && parsed.length ? parsed : defaultCases;
  } catch (error) {
    console.warn("读取缓存失败，使用默认数据", error);
    return defaultCases;
  }
}

function saveCases() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cases));
}

function populateFilters() {
  const cities = ["全部城市", ...new Set(cases.map((item) => item.city))];
  const types = ["全部业态", ...new Set(cases.map((item) => item.storeType))];

  cityFilter.innerHTML = cities.map((city) => `<option value="${city}">${city}</option>`).join("");
  typeFilter.innerHTML = types.map((type) => `<option value="${type}">${type}</option>`).join("");
}

// 检测是否是微信小程序短链
function isWechatMiniProgramLink(url) {
  return typeof url === 'string' && url.trim().startsWith('#小程序://');
}

// 检测是否在微信环境中
function isWechatBrowser() {
  const ua = navigator.userAgent.toLowerCase();
  return /micromessenger/.test(ua);
}

// 处理小程序链接点击
function handleMiniProgramClick(url, event, caseData = null) {
  if (!url) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  if (isWechatMiniProgramLink(url)) {
    // 微信小程序短链
    if (isWechatBrowser()) {
      // 在微信中，尝试直接跳转
      try {
        window.location.href = url;
      } catch (error) {
        console.error("跳转失败:", error);
        showQrcodeModal(url, caseData);
      }
    } else {
      // 不在微信中，显示二维码
      showQrcodeModal(url, caseData);
    }
  } else {
    // 普通链接，直接打开
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

// 显示二维码对话框
let currentMiniProgramUrl = '';
function showQrcodeModal(url, caseData = null) {
  currentMiniProgramUrl = url;
  qrcodeLinkText.textContent = url;
  
  // 优先使用配置的二维码图片
  let qrcodeImageUrl = '';
  if (caseData && caseData.qrcodeImage && caseData.qrcodeImage.trim()) {
    qrcodeImageUrl = caseData.qrcodeImage.trim();
    console.log("使用配置的二维码图片:", qrcodeImageUrl);
  } else {
    // 如果没有配置，使用在线 API 自动生成
    const encodedUrl = encodeURIComponent(url);
    qrcodeImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodedUrl}`;
    console.log("使用自动生成的二维码");
  }
  
  qrcodeContainer.innerHTML = `<img src="${qrcodeImageUrl}" alt="小程序二维码" style="max-width: 100%; height: auto;" onerror="this.onerror=null; this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'200\\'%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\'%3E二维码加载失败%3C/text%3E%3C/svg%3E';" />`;
  
  try {
    qrcodeModal.showModal();
  } catch (error) {
    // 降级方案
    qrcodeModal.style.display = 'block';
    qrcodeModal.setAttribute('open', '');
  }
}

// 关闭二维码对话框
function closeQrcodeModal() {
  try {
    qrcodeModal.close();
  } catch (error) {
    qrcodeModal.style.display = 'none';
    qrcodeModal.removeAttribute('open');
  }
  currentMiniProgramUrl = '';
}

function renderCases() {
  caseGrid.innerHTML = "";
  const filtered = getFilteredCases();

  caseCount.textContent = `${filtered.length} 个案例`;
  emptyState.style.display = filtered.length ? "none" : "block";

  filtered.forEach((item) => {
    const node = caseCardTemplate.content.cloneNode(true);
    const card = node.querySelector(".case-card");
    const cover = node.querySelector(".case-card__cover");
    const cityChip = node.querySelector(".chip.city");
    const typeChip = node.querySelector(".chip.type");
    const title = node.querySelector("h3");
    const desc = node.querySelector(".desc");
    const techContainer = node.querySelector(".tech-tags");
    const link = node.querySelector("a");

    cover.style.backgroundImage = `url('${item.coverImage}')`;
    cityChip.textContent = item.city;
    typeChip.textContent = item.storeType;
    title.textContent = item.name;
    desc.textContent = item.description;
    
    // 处理小程序链接
    if (isWechatMiniProgramLink(item.miniProgramUrl)) {
      // 微信小程序短链，使用点击事件处理
      link.href = 'javascript:void(0)';
      link.addEventListener('click', (e) => handleMiniProgramClick(item.miniProgramUrl, e, item));
      // 添加提示样式
      link.classList.add('wechat-miniprogram-link');
    } else {
      // 普通链接
      link.href = item.miniProgramUrl;
    }

    techContainer.innerHTML = item.technologies
      .map((tech) => `<span>${tech}</span>`)
      .join("");

    caseGrid.appendChild(node);
  });
}

function getFilteredCases() {
  const city = cityFilter.value;
  const type = typeFilter.value;
  const keyword = keywordFilter.value.trim().toLowerCase();

  return cases.filter((item) => {
    const cityMatch = city === "全部城市" || item.city === city;
    const typeMatch = type === "全部业态" || item.storeType === type;
    const keywordMatch =
      !keyword ||
      [item.name, item.description, item.city, item.storeType, ...item.technologies]
        .join("|")
        .toLowerCase()
        .includes(keyword);

    return cityMatch && typeMatch && keywordMatch;
  });
}

function bindEvents() {
  [cityFilter, typeFilter, keywordFilter].forEach((el) =>
    el.addEventListener("input", () => {
      renderCases();
      renderTable();
    }),
  );

  exploreBtn.addEventListener("click", () => {
    document.querySelector(".cases").scrollIntoView({ behavior: "smooth" });
  });

  addCaseBtn.addEventListener("click", () => {
    if (!isAdmin) return;
    openModal();
  });
  consoleAddBtn.addEventListener("click", () => {
    if (!isAdmin) return;
    openModal();
  });

  // 定义处理函数
  function handleAdminLoginClick(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    console.log("=== 管理员登录按钮被点击 ===");
    console.log("当前状态 isAdmin:", isAdmin);
    console.log("authModal 元素:", authModal);
    console.log("authModal.showModal 方法:", typeof authModal?.showModal);
    
    if (isAdmin) {
      const confirmExit = window.confirm("确定退出管理员模式？");
      if (!confirmExit) return;
      isAdmin = false;
      localStorage.removeItem(ADMIN_FLAG_KEY);
      updateAdminUI();
      return;
    }
    
    console.log("准备打开认证对话框...");
    if (!authModal) {
      console.error("authModal 不存在！");
      alert("系统错误：认证对话框未找到");
      return;
    }
    
    try {
      openAuthModal();
      console.log("openAuthModal 调用完成");
    } catch (error) {
      console.error("打开对话框时出错:", error);
      alert("打开登录窗口失败: " + error.message);
    }
  }
  
  // 暴露到全局，供内联 onclick 使用
  window.handleAdminClick = handleAdminLoginClick;
  
  if (adminLoginBtn) {
    // 绑定事件监听器
    adminLoginBtn.addEventListener("click", handleAdminLoginClick);
    adminLoginBtn.onclick = handleAdminLoginClick; // 备用方式
    console.log("管理员登录按钮事件监听器已绑定");
    console.log("按钮元素:", adminLoginBtn);
    console.log("按钮是否可见:", adminLoginBtn.offsetParent !== null);
    console.log("按钮是否禁用:", adminLoginBtn.disabled);
  } else {
    console.error("adminLoginBtn 元素不存在，无法绑定事件");
  }

  closeModalBtn.addEventListener("click", () => closeModal());
  cancelModalBtn.addEventListener("click", () => closeModal());

  caseForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isAdmin) return;
    const formData = new FormData(caseForm);
    const payload = Object.fromEntries(formData.entries());
    payload.technologies = payload.technologies
      ? payload.technologies.split(",").map((item) => item.trim()).filter(Boolean)
      : [];

    if (editingId) {
      cases = cases.map((item) => (item.id === editingId ? { ...item, ...payload } : item));
    } else {
      cases = [{ id: generateId(), ...payload }, ...cases];
    }

    saveCases();
    populateFilters();
    renderCases();
    renderTable();
    closeModal();
  });

  closeAuthBtn.addEventListener("click", () => closeAuthModal());
  cancelAuthBtn.addEventListener("click", () => closeAuthModal());

  authForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const password = authForm.elements.password.value.trim();
    if (password !== ADMIN_PASS) {
      authError.textContent = "口令不正确，请重试或联系管理员重置。";
      authForm.reset();
      return;
    }
    isAdmin = true;
    localStorage.setItem(ADMIN_FLAG_KEY, "true");
    updateAdminUI();
    closeAuthModal();
  });

  // 二维码对话框事件处理
  if (closeQrcodeBtn) {
    closeQrcodeBtn.addEventListener("click", () => closeQrcodeModal());
  }
  
  if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", () => {
      if (currentMiniProgramUrl) {
        navigator.clipboard.writeText(currentMiniProgramUrl).then(() => {
          copyLinkBtn.textContent = "已复制";
          setTimeout(() => {
            copyLinkBtn.textContent = "复制链接";
          }, 2000);
        }).catch(() => {
          // 降级方案：使用传统方法
          const textarea = document.createElement('textarea');
          textarea.value = currentMiniProgramUrl;
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          try {
            document.execCommand('copy');
            copyLinkBtn.textContent = "已复制";
            setTimeout(() => {
              copyLinkBtn.textContent = "复制链接";
            }, 2000);
          } catch (err) {
            alert("复制失败，请手动复制");
          }
          document.body.removeChild(textarea);
        });
      }
    });
  }
  
  if (openInWechatBtn) {
    openInWechatBtn.addEventListener("click", () => {
      if (currentMiniProgramUrl) {
        // 尝试在微信中打开
        if (isWechatBrowser()) {
          window.location.href = currentMiniProgramUrl;
        } else {
          alert("请在微信中打开此页面，或扫描二维码");
        }
      }
    });
  }
  
  // 点击对话框外部关闭
  if (qrcodeModal) {
    qrcodeModal.addEventListener("click", (e) => {
      if (e.target === qrcodeModal) {
        closeQrcodeModal();
      }
    });
  }
}

function renderTable() {
  caseTableBody.innerHTML = "";
  const filtered = getFilteredCases();

  filtered.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.city}</td>
      <td>${item.storeType}</td>
      <td>${item.technologies.join("、")}</td>
      <td class="table-actions">
        ${
          isAdmin
            ? `<button data-id="${item.id}" class="ghost edit-btn">编辑</button>
        <button data-id="${item.id}" class="ghost danger-btn">删除</button>`
            : `<span class="muted-text">登录后可配置</span>`
        }
      </td>
    `;
    caseTableBody.appendChild(row);
  });

  if (isAdmin) {
    caseTableBody.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = cases.find((item) => item.id === btn.dataset.id);
        openModal(target);
      });
    });

    caseTableBody.querySelectorAll(".danger-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const confirmDelete = window.confirm("确定要删除该案例吗？");
        if (!confirmDelete) return;
        cases = cases.filter((item) => item.id !== btn.dataset.id);
        saveCases();
        populateFilters();
        renderCases();
        renderTable();
      });
    });
  }
}

function openModal(target) {
  editingId = target?.id ?? null;
  modalTitle.textContent = target ? "编辑案例" : "新增案例";

  caseForm.reset();
  if (target) {
    caseForm.elements.name.value = target.name || '';
    caseForm.elements.city.value = target.city || '';
    caseForm.elements.storeType.value = target.storeType || '';
    caseForm.elements.miniProgramUrl.value = target.miniProgramUrl || '';
    caseForm.elements.qrcodeImage.value = target.qrcodeImage || '';
    caseForm.elements.coverImage.value = target.coverImage || '';
    caseForm.elements.technologies.value = target.technologies ? target.technologies.join(", ") : '';
    caseForm.elements.description.value = target.description || '';
  }

  caseModal.showModal();
}

function closeModal() {
  editingId = null;
  caseModal.close();
}

function openAuthModal() {
  console.log("=== openAuthModal 函数被调用 ===");
  console.log("authModal:", authModal);
  console.log("authModal 类型:", authModal?.constructor?.name);
  console.log("authModal.showModal:", typeof authModal?.showModal);
  
  if (!authModal) {
    console.error("认证对话框不存在");
    alert("系统错误：无法打开登录窗口，请刷新页面重试");
    return;
  }
  
  if (authError) {
    authError.textContent = "";
    console.log("已清空错误信息");
  }
  if (authForm) {
    authForm.reset();
    console.log("已重置表单");
  }
  
  // 检查浏览器是否支持 showModal
  if (typeof authModal.showModal !== "function") {
    console.error("浏览器不支持 dialog.showModal()");
    // 降级方案：使用 CSS 显示
    authModal.style.display = "block";
    authModal.setAttribute("open", "");
    console.log("使用降级方案显示对话框");
    return;
  }
  
  try {
    console.log("尝试调用 showModal()...");
    authModal.showModal();
    console.log("✓ 认证对话框已成功打开");
    console.log("对话框 open 属性:", authModal.hasAttribute("open"));
    console.log("对话框 display 样式:", window.getComputedStyle(authModal).display);
  } catch (error) {
    console.error("打开认证对话框失败:", error);
    console.error("错误堆栈:", error.stack);
    // 降级方案
    authModal.style.display = "block";
    authModal.setAttribute("open", "");
    alert("使用兼容模式打开登录窗口");
  }
}

function closeAuthModal() {
  authModal.close();
}

function updateAdminUI() {
  if (isAdmin) {
    consoleSection?.classList.remove("hidden");
    addCaseBtn?.classList.remove("hidden");
    adminBadge?.classList.remove("hidden");
    if (adminLoginBtn) adminLoginBtn.textContent = "退出管理员";
  } else {
    consoleSection?.classList.add("hidden");
    addCaseBtn?.classList.add("hidden");
    adminBadge?.classList.add("hidden");
    if (adminLoginBtn) adminLoginBtn.textContent = "管理员登录";
  }
  renderTable();
}

