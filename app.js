// 儲存鍵名
const STORAGE_KEY = 'lunchRestaurants';
const HISTORY_KEY = 'lunchHistory';

// 預設餐廳資料
const DEFAULT_RESTAURANTS = [
    {
        id: 1, name: '鼎泰豐', category: '中式', price: '$$', note: '記得點小籠包', favorite: true,
        lat: 25.0332, lng: 121.5654, openTime: '11:00', closeTime: '21:00',
        items: [
            { id: 101, name: '小籠包 (6顆)', price: 120 },
            { id: 102, name: '蝦仁餛飩湯', price: 100 },
            { id: 103, name: '斜花肉', price: 180 }
        ]
    },
    {
        id: 2, name: '麥當勞', category: '速食', price: '$', note: '大麥克套餐', favorite: false,
        lat: 25.0340, lng: 121.5640, openTime: '07:00', closeTime: '23:00',
        items: [
            { id: 201, name: '大麥克套餐', price: 159 },
            { id: 202, name: '卡拉雞腿堡套餐', price: 139 },
            { id: 203, name: '炸雞塊 (9顆)', price: 149 }
        ]
    },
    {
        id: 3, name: '壽司郎', category: '日式', price: '$$', note: '鮭魚握壽司', favorite: true,
        lat: 25.0320, lng: 121.5660, openTime: '11:30', closeTime: '22:00',
        items: [
            { id: 301, name: '鮭魚握壽司 (2貫)', price: 90 },
            { id: 302, name: '三文魚腹', price: 120 },
            { id: 303, name: '特上壽司拼盤', price: 350 }
        ]
    },
    {
        id: 4, name: '星巴克', category: '咖啡廳', price: '$$', note: '拿鐵咖啡', favorite: false,
        lat: 25.0350, lng: 121.5630, openTime: '08:00', closeTime: '22:00',
        items: [
            { id: 401, name: '拿鐵咖啡 (中)', price: 135 },
            { id: 402, name: '卡布奇諾 (中)', price: 135 },
            { id: 403, name: '焦糖瑪奇朵 (中)', price: 150 }
        ]
    },
    {
        id: 5, name: '必勝客', category: '西式', price: '$$', note: '超級至尊披薩', favorite: false,
        lat: 25.0310, lng: 121.5670, openTime: '11:00', closeTime: '23:00',
        items: [
            { id: 501, name: '超級至尊披薩 (中)', price: 349 },
            { id: 502, name: '海鮮披薩 (中)', price: 329 },
            { id: 503, name: '炸雞全家桶', price: 299 }
        ]
    },
];

// 分類圖示
const CATEGORY_EMOJIS = {
    '中式': '🥢',
    '西式': '🍕',
    '日式': '🍣',
    '韓式': '🍱',
    '東南亞': '🍜',
    '輕食': '🥗',
    '速食': '🍔',
    '咖啡廳': '☕',
    '其他': '🍽️'
};

// 價格標籤
const PRICE_LABELS = {
    '$': '$ (便宜)',
    '$$': '$$ (中等)',
    '$$$': '$$$ (貴)'
};

// 狀態
let restaurants = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [...DEFAULT_RESTAURANTS];
let history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
let nextId = Math.max(...restaurants.map(r => r.id), 0) + 1;

// DOM 元素
const resultCard = document.getElementById('resultCard');
const resultPlaceholder = document.getElementById('resultPlaceholder');
const resultContent = document.getElementById('resultContent');
const resultEmoji = document.getElementById('resultEmoji');
const resultName = document.getElementById('resultName');
const resultCategory = document.getElementById('resultCategory');
const resultPrice = document.getElementById('resultPrice');
const resultNote = document.getElementById('resultNote');
const btnRandom = document.getElementById('btnRandom');
const btnAdd = document.getElementById('btnAdd');
const restaurantList = document.getElementById('restaurantList');
const emptyList = document.getElementById('emptyList');
const historyList = document.getElementById('historyList');
const emptyHistory = document.getElementById('emptyHistory');
const filterCategory = document.getElementById('filterCategory');
const filterPrice = document.getElementById('filterPrice');
const formModal = document.getElementById('formModal');
const restaurantForm = document.getElementById('restaurantForm');
const modalTitle = document.getElementById('modalTitle');
const btnCancel = document.getElementById('btnCancel');
const btnLocate = document.getElementById('btnLocate');
const mapSection = document.getElementById('mapSection');
const btnHideMap = document.getElementById('btnHideMap');
const inputOpenTime = document.getElementById('inputOpenTime');
const inputCloseTime = document.getElementById('inputCloseTime');
const inputLat = document.getElementById('inputLat');
const inputLng = document.getElementById('inputLng');

// 多人點餐 DOM 元素
const inputGroupName = document.getElementById('inputGroupName');
const btnSetGroup = document.getElementById('btnSetGroup');
const inputParticipant = document.getElementById('inputParticipant');
const participantList = document.getElementById('participantList');
const emptyParticipants = document.getElementById('emptyParticipants');
const orderMenuList = document.getElementById('orderMenuList');
const emptyOrderMenu = document.getElementById('emptyOrderMenu');
const orderSummary = document.getElementById('orderSummary');
const summaryList = document.getElementById('summaryList');
const totalAmount = document.getElementById('totalAmount');
const btnResetOrder = document.getElementById('btnResetOrder');

// 多人點餐狀態
let currentGroupName = '';
let participants = [];           // [{id, name}]
let orders = {};                 // {participantId: {restaurantId, itemId, itemName, price}}
let orderStorageKey = '';        // localStorage 鍵名，包含群組名稱

// 地圖與定位狀態
let map = null;
let userMarker = null;
let userCircle = null;
let userLatLng = null;

// 填充篩選選項
function populateFilters() {
    const categories = [...new Set(restaurants.map(r => r.category))];
    filterCategory.innerHTML = '<option value="">全部分類</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filterCategory.appendChild(option);
    });

    filterPrice.innerHTML = '<option value="">全部價格</option>';
    ['$', '$$', '$$$'].forEach(price => {
        const option = document.createElement('option');
        option.value = price;
        option.textContent = PRICE_LABELS[price];
        filterPrice.appendChild(option);
    });
}

// 隨機選擇
function handleRandomPick() {
    const filtered = getFilteredRestaurants();

    if (filtered.length === 0) {
        showToast('目前沒有符合條件的餐廳喔');
        return;
    }

    btnRandom.classList.add('spinning');
    btnRandom.textContent = '思考中...';

    let count = 0;
    const interval = setInterval(() => {
        const random = filtered[Math.floor(Math.random() * filtered.length)];
        resultEmoji.textContent = CATEGORY_EMOJIS[random.category] || '🍽️';
        resultName.textContent = random.name;
        count++;

        if (count >= 15) {
            clearInterval(interval);
            const final = filtered[Math.floor(Math.random() * filtered.length)];
            resultEmoji.textContent = CATEGORY_EMOJIS[final.category] || '🍽️';
            resultName.textContent = final.name;
            resultCategory.textContent = final.category;
            resultPrice.textContent = PRICE_LABELS[final.price] || final.price;
            resultNote.textContent = final.note ? `💡 ${final.note}` : '';

            resultPlaceholder.classList.add('hidden');
            resultContent.classList.remove('hidden');

            btnRandom.classList.remove('spinning');
            btnRandom.textContent = '🎲 再隨機一次';

            addToHistory(final);
            showToast(`決定了：${final.name}`);
        }
    }, 100);
}

function getFilteredRestaurants() {
    const cat = filterCategory.value;
    const price = filterPrice.value;

    return restaurants.filter(r => {
        const matchCat = cat ? r.category === cat : true;
        const matchPrice = price ? r.price === price : true;
        return matchCat && matchPrice;
    });
}
// 渲染餐廳清單
function renderList() {
    const filtered = getFilteredRestaurants();
    restaurantList.innerHTML = '';

    if (filtered.length === 0) {
        emptyList.classList.remove('hidden');
        return;
    }

    emptyList.classList.add('hidden');

    // 若有定位，依距離從近到遠排序
    const sorted = userLatLng
        ? filtered.map(r => ({...r, dist: r.lat && r.lng ? getDistance(userLatLng.latitude, userLatLng.longitude, r.lat, r.lng) : Infinity}))
            .sort((a, b) => a.dist - b.dist)
        : filtered;

    sorted.forEach(r => {
        const li = document.createElement('li');
        li.className = 'restaurant-item';
        const dist = r.dist !== Infinity && r.lat && r.lng
            ? ` <span class="distance-text">• 約 ${r.dist.toFixed(1)} km</span>`
            : '';
        const open = r.openTime && r.closeTime ? isOpenNow(r.openTime, r.closeTime) : null;
        const statusHtml = open !== null
            ? ` <span class="status-${open ? 'open' : 'closed'}">${open ? '🟢 營業中' : '🔴 已打烊'}</span>`
            : '';
        const safeName = r.name.replace(/'/g, "\\'");
        li.innerHTML = `
            <div class="restaurant-info">
                <h3>${r.favorite ? '⭐ ' : ''}${r.name}</h3>
                <div class="restaurant-meta">
                    <span>${CATEGORY_EMOJIS[r.category] || '🍽️'} ${r.category}</span>
                    <span class="divider">•</span>
                    <span>${PRICE_LABELS[r.price] || r.price}</span>
                    ${r.note ? `<span class="divider">•</span><span>💡 ${r.note}</span>` : ''}
                    ${dist}
                    ${statusHtml}
                </div>
            </div>
            <div class="restaurant-actions">
                <button class="btn-edit" onclick="editRestaurant(${r.id})">編輯</button>
                <button class="btn-delete" onclick="deleteRestaurant(${r.id})">刪除</button>
                ${r.lat && r.lng ? `<button class="btn-navigate" onclick="navigateTo(${r.lat}, ${r.lng}, '${safeName}')">導航</button>` : ''}
            </div>
        `;
        restaurantList.appendChild(li);
    });
}

// 渲染歷史
function renderHistory() {
    historyList.innerHTML = '';

    if (history.length === 0) {
        emptyHistory.classList.remove('hidden');
        return;
    }

    emptyHistory.classList.add('hidden');

    history.slice(0, 10).forEach(item => {
        const li = document.createElement('li');
        li.className = 'history-item';
        const date = new Date(item.date).toLocaleString('zh-TW', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
        li.textContent = `${date} - ${item.name}`;
        historyList.appendChild(li);
    });
}

// 打開表單
function openForm(editingId = null) {
    restaurantForm.reset();
    restaurantIdInput.value = '';
    modalTitle.textContent = editingId ? '編輯餐廳' : '新增餐廳';

    if (editingId) {
        const r = restaurants.find(r => r.id === editingId);
        if (r) {
            restaurantIdInput.value = r.id;
            inputName.value = r.name;
            inputCategory.value = r.category;
            inputPrice.value = r.price;
            inputNote.value = r.note || '';
            inputFavorite.checked = r.favorite || false;
            inputOpenTime.value = r.openTime || '';
            inputCloseTime.value = r.closeTime || '';
            inputLat.value = r.lat || '';
            inputLng.value = r.lng || '';
        }
    }

    formModal.classList.remove('hidden');
    inputName.focus();
}

// 關閉表單
function closeForm() {
    formModal.classList.add('hidden');
}

// 提交表單
function handleFormSubmit(e) {
    e.preventDefault();

    const id = restaurantIdInput.value ? parseInt(restaurantIdInput.value) : null;

    if (id) {
        // 編輯：保留原有的 items 與其他欄位
        const index = restaurants.findIndex(r => r.id === id);
        if (index !== -1) {
            const original = restaurants[index];
            restaurants[index] = {
                ...original,
                id,
                name: inputName.value.trim(),
                category: inputCategory.value,
                price: inputPrice.value,
                note: inputNote.value.trim(),
                favorite: inputFavorite.checked,
                openTime: inputOpenTime.value,
                closeTime: inputCloseTime.value,
                lat: inputLat.value ? parseFloat(inputLat.value) : null,
                lng: inputLng.value ? parseFloat(inputLng.value) : null
            };
            showToast('餐廳資料已更新');
        }
    } else {
        // 新增：給予空的 items 陣列
        restaurants.push({
            id: nextId++,
            name: inputName.value.trim(),
            category: inputCategory.value,
            price: inputPrice.value,
            note: inputNote.value.trim(),
            favorite: inputFavorite.checked,
            openTime: inputOpenTime.value,
            closeTime: inputCloseTime.value,
            lat: inputLat.value ? parseFloat(inputLat.value) : null,
            lng: inputLng.value ? parseFloat(inputLng.value) : null,
            items: []
        });
        showToast('餐廳已新增');
    }

    save();
    populateFilters();
    renderList();
    closeForm();
}

// 編輯餐廳 (全域)
window.editRestaurant = function(id) {
    openForm(id);
};

// 刪除餐廳 (全域)
window.deleteRestaurant = function(id) {
    if (!confirm('確定要刪除這家餐廳嗎？')) return;

    restaurants = restaurants.filter(r => r.id !== id);
    save();
    populateFilters();
    renderList();
    showToast('餐廳已刪除');
};

// 啟動
init();

// 加入歷史紀錄
function addToHistory(restaurant) {
    const record = {
        id: Date.now(),
        name: restaurant.name,
        category: restaurant.category,
        price: restaurant.price,
        date: new Date().toISOString()
    };

    history.unshift(record);
    if (history.length > 50) history.pop();

    save();
    renderHistory();
}
const restaurantIdInput = document.getElementById('restaurantId');
const inputName = document.getElementById('inputName');
const inputCategory = document.getElementById('inputCategory');
const inputPrice = document.getElementById('inputPrice');
const inputNote = document.getElementById('inputNote');
const inputFavorite = document.getElementById('inputFavorite');
const toast = document.getElementById('toast');

// 初始化
function init() {
    populateFilters();
    renderList();
    renderHistory();

    btnRandom.addEventListener('click', handleRandomPick);
    btnAdd.addEventListener('click', () => openForm());
    btnCancel.addEventListener('click', closeForm);
    restaurantForm.addEventListener('submit', handleFormSubmit);

    filterCategory.addEventListener('change', renderList);
    filterPrice.addEventListener('change', renderList);

    formModal.addEventListener('click', (e) => {
        if (e.target === formModal) closeForm();
    });

    btnLocate.addEventListener('click', handleLocate);
    btnHideMap.addEventListener('click', () => {
        mapSection.classList.add('hidden');
    });

    // 多人點餐事件
    btnSetGroup.addEventListener('click', setGroup);
    inputGroupName.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') setGroup();
    });

    inputParticipant.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addParticipant();
    });

    btnResetOrder.addEventListener('click', resetOrder);
}

// 儲存到 localStorage
function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(restaurants));
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
}

// 顯示 toast
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

// 初始化 Leaflet 地圖
function initMap(lat, lng) {
    if (map) {
        map.remove();
    }
    map = L.map('map', {
        center: [lat, lng],
        zoom: 15
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    if (userMarker) {
        map.removeLayer(userMarker);
    }
    userMarker = L.marker([lat, lng]).addTo(map)
        .bindPopup('你在這裡')
        .openPopup();

    if (userCircle) {
        map.removeLayer(userCircle);
    }
    userCircle = L.circle([lat, lng], {
        color: '#ff6b6b',
        fillColor: '#ff6b6b',
        fillOpacity: 0.2,
        radius: 500
    }).addTo(map);

    renderMapRestaurants(lat, lng);
}

// Haversine 距離計算 (公里)
function getDistance(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// 檢查是否營業中
function isOpenNow(openTime, closeTime) {
    if (!openTime || !closeTime) return true;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const openMin = parseInt(openTime.split(':')[0]) * 60 + parseInt(openTime.split(':')[1]);
    const closeMin = parseInt(closeTime.split(':')[0]) * 60 + parseInt(closeTime.split(':')[1]);
    return nowMin >= openMin && nowMin <= closeMin;
}

// 一鍵導航 (開啟 Google Maps)
function navigateTo(lat, lng, name) {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination-name=${encodeURIComponent(name)}`;
    window.open(url, '_blank');
}

// 定位附近餐廳
function handleLocate() {
    if (!navigator.geolocation) {
        showToast('此瀏覽器不支援地理定位');
        return;
    }

    btnLocate.disabled = true;
    btnLocate.textContent = '定位中...';

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            userLatLng = { latitude, longitude };
            mapSection.classList.remove('hidden');
            initMap(latitude, longitude);
            btnLocate.disabled = false;
            btnLocate.textContent = '📍 定位附近';
            renderList();
            showToast('已定位，地圖顯示附近餐廳');
        },
        (error) => {
            btnLocate.disabled = false;
            btnLocate.textContent = '📍 定位附近';
            let msg = '定位失敗';
            if (error.code === error.PERMISSION_DENIED) msg = '請允許瀏覽器存取定位';
            else if (error.code === error.POSITION_UNAVAILABLE) msg = '無法取得位置資訊';
            else if (error.code === error.TIMEOUT) msg = '定位超時';
            showToast(msg);
        },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

// 在地圖上顯示餐廳標記
function renderMapRestaurants(lat, lng) {
    if (!map) return;

    map.eachLayer((layer) => {
        if (layer instanceof L.Marker && layer !== userMarker) {
            map.removeLayer(layer);
        }
    });

    const bounds = [];
    bounds.push([lat, lng]);

    restaurants.forEach(r => {
        if (r.lat && r.lng) {
            const dist = getDistance(lat, lng, r.lat, r.lng);
            const open = isOpenNow(r.openTime, r.closeTime);
            const status = open ? '營業中' : '已打烊';
            const markerColor = open ? '#2ecc71' : '#e74c3c';
            const marker = L.marker([r.lat, r.lng], {
                icon: L.divIcon({
                    className: 'custom-marker',
                    html: `<div style="background:${markerColor};width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 4px rgba(0,0,0,0.3)"></div>`,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                })
            }).addTo(map);
            marker.bindPopup(
                `<b>${r.name}</b><br>${r.category} • ${PRICE_LABELS[r.price] || r.price}<br>${status} • 約 ${dist.toFixed(1)} km<br>${r.note || ''}`
            );
            bounds.push([r.lat, r.lng]);
        }
    });

    if (bounds.length > 1) {
        map.fitBounds(bounds, { padding: [50, 50] });
    }
}

// ================= 多人投票功能 =================

// 設定群組名稱
function setGroup() {
    const name = inputGroupName.value.trim();
    if (!name) {
        showToast('請輸入群組名稱');
        return;
    }

    currentGroupName = name;
    orderStorageKey = `order_${currentGroupName}`;

    const saved = localStorage.getItem(orderStorageKey);
    if (saved) {
        const data = JSON.parse(saved);
        participants = data.participants || [];
        orders = data.orders || {};
    } else {
        participants = [];
        orders = {};
    }

    inputGroupName.disabled = true;
    btnSetGroup.disabled = true;
    btnSetGroup.textContent = '群組已設定';

    renderParticipants();
    renderOrderMenu();
    renderOrderSummary();
    showToast(`群組「${currentGroupName}」已設定`);
}

// 新增參與者
function addParticipant() {
    if (!currentGroupName) {
        showToast('請先設定群組名稱');
        inputParticipant.value = '';
        return;
    }

    const name = inputParticipant.value.trim();
    if (!name) return;

    if (participants.some(p => p.name === name)) {
        showToast('這個暱稱已經存在');
        inputParticipant.value = '';
        return;
    }

    participants.push({ id: Date.now(), name });
    inputParticipant.value = '';
    saveOrderData();
    renderParticipants();
    renderOrderMenu();
    renderOrderSummary();
}

// 移除參與者
function removeParticipant(id) {
    participants = participants.filter(p => p.id !== id);

    // 移除該人的點餐紀錄
    delete orders[id];

    saveOrderData();
    renderParticipants();
    renderOrderMenu();
    renderOrderSummary();
}

// 選擇餐點（每人只能選一個）
function selectItem(participantId, restaurantId, itemId, itemName, price) {
    if (!currentGroupName) {
        showToast('請先設定群組名稱');
        return;
    }

    orders[participantId] = {
        restaurantId,
        itemId,
        itemName,
        price
    };

    saveOrderData();
    renderOrderMenu();
    renderOrderSummary();
    showToast('點餐已更新');
}

// 儲存點餐資料
function saveOrderData() {
    if (!orderStorageKey) return;
    localStorage.setItem(orderStorageKey, JSON.stringify({
        participants,
        orders
    }));
}

// 渲染參與者清單
function renderParticipants() {
    participantList.innerHTML = '';

    if (participants.length === 0) {
        emptyParticipants.style.display = 'block';
    } else {
        emptyParticipants.style.display = 'none';
        participants.forEach(p => {
            const li = document.createElement('li');
            li.className = 'participant-item';
            li.innerHTML = `
                <span class="participant-name">${escapeHtml(p.name)}</span>
                <button class="btn-remove-participant" onclick="removeParticipant(${p.id})">移除</button>
            `;
            participantList.appendChild(li);
        });
    }
}

// 渲染點餐選單
function renderOrderMenu() {
    orderMenuList.innerHTML = '';

    if (!currentGroupName) {
        emptyOrderMenu.style.display = 'block';
        emptyOrderMenu.textContent = '請先設定群組名稱';
        return;
    }

    if (restaurants.length === 0) {
        emptyOrderMenu.style.display = 'block';
        emptyOrderMenu.textContent = '尚無餐廳，請先新增';
        return;
    }

    if (participants.length === 0) {
        emptyOrderMenu.style.display = 'block';
        emptyOrderMenu.textContent = '尚無參與者，請先加入';
        return;
    }

    emptyOrderMenu.style.display = 'none';

    // 顯示每個參與者可選的餐點
    participants.forEach(p => {
        const participantOrder = orders[p.id];

        // 找出該參與者已點的餐點屬於哪家餐廳
        const orderedRestaurantId = participantOrder ? participantOrder.restaurantId : null;

        restaurants.forEach(r => {
            if (!r.items || r.items.length === 0) return;

            r.items.forEach(item => {
                const li = document.createElement('li');
                li.className = 'order-menu-item';

                const isSelected = participantOrder && participantOrder.itemId === item.id;
                const isFromSameRestaurant = orderedRestaurantId === r.id || !orderedRestaurantId;

                li.innerHTML = `
                    <div class="order-item-info">
                        <div class="order-item-name">
                            ${escapeHtml(p.name)} → ${escapeHtml(r.name)} / ${escapeHtml(item.name)}
                        </div>
                        <div class="order-item-meta">
                            $${item.price} ${isSelected ? '✅ 已選' : ''}
                        </div>
                    </div>
                    <button class="btn-order ${isSelected ? 'ordered' : ''}"
                        onclick="selectItem(${p.id}, ${r.id}, ${item.id}, '${escapeHtml(item.name)}', ${item.price})"
                        ${!isFromSameRestaurant ? 'disabled' : ''}
                        title="${!isFromSameRestaurant ? '請先選同一家餐廳' : ''}">
                        ${isSelected ? '✅ 已點' : '🍔 點餐'}
                    </button>
                `;
                orderMenuList.appendChild(li);
            });
        });
    });

    renderOrderSummary();
}

// 渲染點餐結果彙總
function renderOrderSummary() {
    summaryList.innerHTML = '';
    let total = 0;

    if (Object.keys(orders).length === 0) {
        orderSummary.style.display = 'none';
        return;
    }

    orderSummary.style.display = 'block';

    participants.forEach(p => {
        const order = orders[p.id];
        if (!order) return;

        total += order.price;

        const div = document.createElement('div');
        div.className = 'summary-item';
        div.innerHTML = `
            <span class="summary-person">${escapeHtml(p.name)}</span>
            <div class="summary-item-detail">${escapeHtml(order.itemName)} @ ${escapeHtml(restaurants.find(r => r.id === order.restaurantId)?.name || '')}</div>
            <span class="summary-item-price">$${order.price}</span>
        `;
        summaryList.appendChild(div);
    });

    totalAmount.textContent = `$${total}`;
}

// 重新點餐
function resetOrder() {
    if (!confirm('確定要清除所有點餐紀錄嗎？')) return;

    orders = {};
    saveOrderData();
    renderOrderMenu();
    renderOrderSummary();
    showToast('點餐紀錄已清除');
}

// 工具函數：轉義 HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}