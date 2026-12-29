const $ = id => document.getElementById(id);

let token = sessionStorage.getItem('arenaToken') || '';
let user = null;
let currentPage = 'dashboard';
let records = [];
let editorAction = null;

const isAdmin = () => user?.role === 'admin';

const money = value =>
    Number(value || 0).toLocaleString('vi-VN') + ' đ';

const escapeHTML = value => String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const names = {
    dashboard: 'Tổng quan',
    courts: 'Quản lý sân thể thao',
    timeslots: 'Khung giờ và bảng giá',
    bookings: 'Quản lý lịch đặt sân',
    maintenances: 'Lịch bảo dưỡng',
    reviews: 'Đánh giá sân',
    profile: 'Tài khoản cá nhân'
};

const statusNames = {
    active: 'Hoạt động',
    inactive: 'Ngừng hoạt động',
    maintenance: 'Bảo dưỡng',
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
    scheduled: 'Đã lên lịch',
    processing: 'Đang thực hiện',
    available: 'Còn trống',
    booked: 'Đã đặt',
    expired: 'Đã qua giờ'
};

const sportNames = {
    football: 'Bóng đá',
    badminton: 'Cầu lông',
    tennis: 'Tennis',
    pickleball: 'Pickleball'
};

// ============================
// KẾT NỐI API
// ============================

async function api(path, method = 'GET', body) {
    const headers = {};

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch('/api' + path, {
        method,
        headers,
        body: body === undefined
            ? undefined
            : JSON.stringify(body)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 401 && token) {
            logout();
        }

        throw new Error(
            result.message || 'Yêu cầu không thành công'
        );
    }

    return result;
}

function notify(message, error = false) {
    $('notice').innerHTML = `
        <div class="notice ${error ? 'fail' : ''}">
            ${escapeHTML(message)}
        </div>
    `;
}

// ============================
// ĐĂNG NHẬP VÀ ĐĂNG XUẤT
// ============================

function logout() {
    token = '';
    user = null;

    sessionStorage.removeItem('arenaToken');

    if ($('editor').open) $('editor').close();

    $('appScreen').classList.add('hidden');
    $('loginScreen').classList.remove('hidden');
    $('password').value = '';
}

$('logoutBtn').onclick = logout;

$('loginForm').onsubmit = async event => {
    event.preventDefault();

    $('loginError').textContent = '';

    try {
        const result = await api('/auth/login', 'POST', {
            email: $('email').value.trim(),
            password: $('password').value
        });

        token = result.token;
        user = result.user;

        sessionStorage.setItem('arenaToken', token);

        startApp();
    } catch (error) {
        $('loginError').textContent = error.message;
    }
};

function startApp() {
    $('loginScreen').classList.add('hidden');
    $('appScreen').classList.remove('hidden');

    $('userName').textContent = user.fullname;

    $('userRole').textContent = isAdmin()
        ? 'Quản trị viên'
        : 'Khách hàng';

    document.querySelectorAll('[data-page]').forEach(button => {
        const page = button.dataset.page;

        const adminOnly = [
            'timeslots',
            'maintenances'
        ].includes(page);

        button.classList.toggle(
            'hidden',
            !isAdmin() && adminOnly
        );

        button.onclick = () => loadPage(page);
    });

    loadPage(location.pathname.slice(1) || 'dashboard', false);
}

// ============================
// ĐIỀU HƯỚNG WEBSITE
// ============================

window.addEventListener('popstate', () => {
    if (user) {
        loadPage(
            location.pathname.slice(1) || 'dashboard',
            false
        );
    }
});

async function loadPage(page, push = true) {
    if (
        !Object.hasOwn(names, page) ||
        (
            !isAdmin() &&
            ['timeslots', 'maintenances'].includes(page)
        )
    ) {
        page = 'dashboard';
    }

    const url = '/' + page;

    if (location.pathname !== url) {
        if (push) {
            history.pushState({}, '', url);
        } else {
            history.replaceState({}, '', url);
        }
    }

    currentPage = page;

    $('pageTitle').textContent = names[page];
    $('notice').innerHTML = '';
    $('content').innerHTML =
        '<div class="empty">Đang tải dữ liệu...</div>';

    document.querySelectorAll('[data-page]').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.page === page
        );
    });

    try {
        if (page === 'dashboard') {
            await dashboard();
        } else if (page === 'profile') {
            await profile();
        } else {
            await loadRecords(page);
        }
    } catch (error) {
        if (currentPage === page) {
            $('content').innerHTML = '';
            notify(error.message, true);
        }
    }
}

// ============================
// DASHBOARD THỐNG KÊ
// ============================

async function dashboard() {
    const requests = [
        api('/courts'),
        api('/bookings'),
        api('/reviews')
    ];

    if (isAdmin()) {
        requests.push(api('/maintenances'));
    }

    const [courts, bookings, reviews, maintenances] =
        await Promise.all(requests);

    if (currentPage !== 'dashboard') return;

    const bookingList = bookings.data || [];
    const reviewList = reviews.data || [];

    const revenue = bookingList
        .filter(item => item.status === 'completed')
        .reduce(
            (sum, item) => sum + Number(item.totalPrice || 0),
            0
        );

    const average = reviewList.length
        ? (
            reviewList.reduce(
                (sum, item) => sum + item.rating,
                0
            ) / reviewList.length
        ).toFixed(1)
        : '0';

    const stats = [
        ['Sân thể thao', courts.count],
        ['Lượt đặt sân', bookings.count],
        [
            isAdmin() ? 'Doanh thu hoàn thành' : 'Chi phí đã sử dụng',
            money(revenue)
        ],
        [
            isAdmin() ? 'Lịch bảo dưỡng' : 'Điểm đánh giá',
            isAdmin() ? maintenances.count : average + '/5'
        ]
    ];

    $('content').innerHTML = `
        <div class="stats-grid">
            ${stats.map(item => `
                <div class="stat">
                    <p>${escapeHTML(item[0])}</p>
                    <h2>${escapeHTML(item[1])}</h2>
                </div>
            `).join('')}
        </div>

        <div class="panel">
            <div class="panel-header">
                <h2>Lịch đặt sân gần đây</h2>
            </div>

            ${makeTable(
                ['Mã đặt sân', 'Tên sân', 'Ngày đặt', 'Tổng tiền', 'Trạng thái'],
                bookingList.slice(0, 8).map(item => [
                    item.bookingCode,
                    item.courtId?.name,
                    item.bookingDate,
                    money(item.totalPrice),
                    statusNames[item.status] || item.status
                ])
            )}
        </div>

        <div class="panel">
            <h2>Đánh giá trung bình: ${average}/5</h2>
        </div>
    `;
}

function makeTable(headers, rows) {
    if (!rows.length) {
        return '<div class="empty">Chưa có dữ liệu</div>';
    }

    return `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        ${headers.map(h =>
                            `<th>${escapeHTML(h)}</th>`
                        ).join('')}
                    </tr>
                </thead>

                <tbody>
                    ${rows.map(row => `
                        <tr>
                            ${row.map(cell =>
                                `<td>${escapeHTML(cell)}</td>`
                            ).join('')}
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// ============================
// CẤU HÌNH DANH MỤC
// ============================

const configs = {
    courts: {
        headers: [
            'Mã sân', 'Tên sân', 'Loại sân',
            'Địa chỉ', 'Sức chứa', 'Trạng thái'
        ],

        cells: item => [
            item.code,
            item.name,
            sportNames[item.sportType] || item.sportType,
            item.location,
            item.capacity,
            statusNames[item.status] || item.status
        ]
    },

    timeslots: {
        headers: [
            'Tên sân', 'Bắt đầu',
            'Kết thúc', 'Bảng giá', 'Trạng thái'
        ],

        cells: item => [
            item.courtId?.name,
            item.startTime,
            item.endTime,
            money(item.price),
            item.active ? 'Hoạt động' : 'Vô hiệu hóa'
        ]
    },

    bookings: {
        headers: [
            'Mã đặt sân', 'Khách hàng', 'Tên sân',
            'Ngày đặt', 'Khung giờ', 'Tổng tiền', 'Trạng thái'
        ],

        cells: item => [
            item.bookingCode,
            item.userId?.fullname,
            item.courtId?.name,
            item.bookingDate,
            `${item.timeSlotId?.startTime || ''} - ${item.timeSlotId?.endTime || ''}`,
            money(item.totalPrice),
            statusNames[item.status] || item.status
        ]
    },

    maintenances: {
        headers: [
            'Tên sân', 'Lý do', 'Bắt đầu',
            'Kết thúc', 'Chi phí', 'Trạng thái'
        ],

        cells: item => [
            item.courtId?.name,
            item.reason,
            new Date(item.startDate).toLocaleString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh'
            }),
            new Date(item.endDate).toLocaleString('vi-VN', {
                timeZone: 'Asia/Ho_Chi_Minh'
            }),
            money(item.cost),
            statusNames[item.status] || item.status
        ]
    },

    reviews: {
        headers: [
            'Khách hàng', 'Tên sân', 'Số sao', 'Nhận xét'
        ],

        cells: item => [
            item.userId?.fullname,
            item.courtId?.name,
            item.rating + '/5',
            item.comment
        ]
    }
};

// ============================
// HIỂN THỊ DANH SÁCH
// ============================

async function loadRecords(page) {
    const result = await api('/' + page);

    if (currentPage !== page) return;

    records = result.data || [];

    const allowAdd = isAdmin()
        ? ['courts', 'timeslots', 'maintenances'].includes(page)
        : ['bookings', 'reviews'].includes(page);

    $('content').innerHTML = `
        <div class="panel">
            <div class="panel-header">
                <h2>${escapeHTML(names[page])}</h2>

                ${allowAdd
                    ? '<button id="addBtn" class="primary">+ Thêm mới</button>'
                    : ''}
            </div>

            <div class="toolbar">
                <input id="searchBox" placeholder="Tìm kiếm dữ liệu...">

                <button id="refreshBtn" class="secondary">
                    Làm mới
                </button>
            </div>

            <div id="recordTable"></div>
        </div>
    `;

    $('searchBox').oninput = renderRecords;
    $('refreshBtn').onclick = () => loadPage(page);

    if ($('addBtn')) {
        $('addBtn').onclick = () => safeEdit(null);
    }

    renderRecords();
}

function renderRecords() {
    const config = configs[currentPage];
    const keyword = $('searchBox').value.toLowerCase();

    const filtered = records.filter(item =>
        config.cells(item).join(' ')
            .toLowerCase()
            .includes(keyword)
    );

    if (!filtered.length) {
        $('recordTable').innerHTML =
            '<div class="empty">Không có dữ liệu phù hợp</div>';
        return;
    }

    $('recordTable').innerHTML = `
        <div class="table-wrap">
            <table>
                <thead>
                    <tr>
                        ${config.headers.map(h =>
                            `<th>${escapeHTML(h)}</th>`
                        ).join('')}
                        <th>Thao tác</th>
                    </tr>
                </thead>

                <tbody>
                    ${filtered.map((item, index) => `
                        <tr>
                            ${config.cells(item).map(value =>
                                `<td>${escapeHTML(value)}</td>`
                            ).join('')}

                            <td class="actions">
                                ${actionButtons(item, index)}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    $('recordTable')
        .querySelectorAll('[data-action]')
        .forEach(button => {
            button.onclick = async () => {
                const item = filtered[
                    Number(button.dataset.index)
                ];

                const action = button.dataset.action;

                if (action === 'edit') {
                    return safeEdit(item);
                }

                if (action === 'availability') {
                    return showAvailability(item);
                }

                if (action === 'review') {
                    return openReview(item._id);
                }

                await performAction(action, item);
            };
        });
}

function actionButtons(item, index) {
    const btn = (action, label, danger = false) => `
        <button
            data-action="${action}"
            data-index="${index}"
            class="${danger ? 'danger' : ''}">
            ${label}
        </button>
    `;

    let html = '';

    if (currentPage === 'bookings') {
        const date = String(item.bookingDate || '').slice(0, 10);
        const start = item.timeSlotId?.startTime;
        const end = item.timeSlotId?.endTime;

        const beforeStart = start &&
            new Date(`${date}T${start}:00+07:00`) > new Date();

        const afterEnd = end &&
            new Date(`${date}T${end}:00+07:00`) <= new Date();

        if (
            ['pending', 'confirmed'].includes(item.status) &&
            beforeStart
        ) {
            html += btn('edit', 'Đổi lịch');
            html += btn('delete', 'Hủy lịch', true);
        }

        if (isAdmin() && item.status === 'pending' && beforeStart) {
            html += btn('confirmed', 'Xác nhận');
        }

        if (isAdmin() && item.status === 'confirmed' && afterEnd) {
            html += btn('completed', 'Hoàn thành');
        }

        if (
            !isAdmin() &&
            ['confirmed', 'completed'].includes(item.status) &&
            afterEnd &&
            !item.customerConfirmed
        ) {
            html += btn('completed', 'Xác nhận đã sử dụng');
        }

        if (
            !isAdmin() &&
            item.status === 'completed' &&
            item.customerConfirmed
        ) {
            html += btn('review', 'Đánh giá');
        }

        return html || '—';
    }

    if (currentPage === 'reviews') {
        const own = String(item.userId?._id || item.userId) ===
            String(user._id);

        if (own && !isAdmin()) {
            html += btn('edit', 'Sửa');
        }

        if (own || isAdmin()) {
            html += btn('delete', 'Xóa', true);
        }

        return html || '—';
    }

    if (currentPage === 'courts') {
        html += btn('availability', 'Xem giờ trống');
    }

    if (isAdmin()) {
        html += btn('edit', 'Sửa');
        html += btn('delete', 'Xóa', true);
    }

    return html || '—';
}

async function performAction(action, item) {
    const page = currentPage;

    try {
        let result;

        if (action === 'delete') {
            if (!confirm('Bạn xác nhận thực hiện thao tác này?')) {
                return;
            }

            result = await api(
                '/' + page + '/' + item._id,
                'DELETE'
            );
        } else {
            result = await api(
                '/bookings/' + item._id + '/status',
                'PATCH',
                { status: action }
            );
        }

        await loadPage(page);
        notify(result.message || 'Thao tác thành công');
    } catch (error) {
        notify(error.message, true);
    }
}

// ============================
// HỘP THOẠI THÊM VÀ SỬA
// ============================

function field(name, label, value = '', type = 'text', extra = {}) {
    return { name, label, value, type, ...extra };
}

function selectField(name, label, value, options) {
    return { name, label, value, options };
}

function openEditor(title, fields, action) {
    $('editorTitle').textContent = title;
    $('editorError').textContent = '';
    $('editorFields').innerHTML = '';

    editorAction = action;

    for (const field of fields) {
        const label = document.createElement('label');
        label.textContent = field.label;

        const input = document.createElement(
            field.options ? 'select' : 'input'
        );

        input.name = field.name;
        input.required = field.required !== false;

        if (field.options) {
            for (const option of field.options) {
                const el = document.createElement('option');

                el.value = option[0];
                el.textContent = option[1];

                input.appendChild(el);
            }
        } else {
            input.type = field.type || 'text';

            if (input.type === 'number') {
                input.min = field.min ?? 0;
                input.step = 1;

                if (field.max !== undefined) {
                    input.max = field.max;
                }
            }
        }

        input.value = field.value ?? '';

        $('editorFields').append(label, input);
    }

    if (!$('editor').open) {
        $('editor').showModal();
    }
}

$('closeEditor').onclick = () => $('editor').close();

$('editorForm').onsubmit = async event => {
    event.preventDefault();

    $('editorError').textContent = '';

    const data = {};

    const submitButton = $('editorForm')
        .querySelector('button[type="submit"]');

    for (const input of $('editorFields').querySelectorAll('input, select')) {
        data[input.name] = input.type === 'number'
            ? Number(input.value)
            : input.value;
    }

    try {
        submitButton.disabled = true;

        const result = await editorAction(data);

        if (result !== false) {
            $('editor').close();
        }
    } catch (error) {
        $('editorError').textContent = error.message;
    } finally {
        submitButton.disabled = false;
    }
};

function localDateTime(value) {
    if (!value) return '';

    return new Date(
        new Date(value).getTime() + 7 * 3600000
    ).toISOString().slice(0, 16);
}

async function safeEdit(item) {
    try {
        await editRecord(item);
    } catch (error) {
        notify(error.message, true);
    }
}

// ============================
// THÊM VÀ SỬA DỮ LIỆU
// ============================

async function editRecord(item) {
    const page = currentPage;
    const data = item || {};
    let fields = [];

    if (page === 'courts') {
        fields = [
            field('code', 'Mã sân', data.code),
            field('name', 'Tên sân', data.name),

            selectField(
                'sportType',
                'Loại thể thao',
                data.sportType || 'football',
                Object.entries(sportNames)
            ),

            field('location', 'Địa chỉ sân', data.location),

            field(
                'capacity', 'Sức chứa',
                data.capacity || 4, 'number', { min: 1 }
            ),

            field(
                'description', 'Mô tả',
                data.description, 'text', { required: false }
            ),

            selectField(
                'status',
                'Trạng thái',
                data.status || 'active',
                [
                    ['active', 'Hoạt động'],
                    ['maintenance', 'Bảo dưỡng'],
                    ['inactive', 'Ngừng hoạt động']
                ]
            )
        ];
    }

    if (page === 'timeslots' || page === 'maintenances') {
        const result = await api('/courts');

        const options = result.data.map(court => [
            court._id,
            court.code + ' - ' + court.name
        ]);

        if (!options.length) {
            throw new Error('Chưa có sân thể thao');
        }

        if (!item || page === 'maintenances') {
            fields.push(
                selectField(
                    'courtId',
                    'Chọn sân',
                    data.courtId?._id || options[0][0],
                    options
                )
            );
        }

        if (page === 'timeslots') {
            fields.push(
                field(
                    'startTime', 'Giờ bắt đầu',
                    data.startTime || '06:00', 'time'
                ),

                field(
                    'endTime', 'Giờ kết thúc',
                    data.endTime || '07:00', 'time'
                ),

                field(
                    'price', 'Giá tiền',
                    data.price ?? 150000, 'number'
                )
            );

            if (item) {
                fields.push(
                    selectField(
                        'active',
                        'Trạng thái',
                        String(data.active),
                        [
                            ['true', 'Hoạt động'],
                            ['false', 'Vô hiệu hóa']
                        ]
                    )
                );
            }
        } else {
            fields.push(
                field(
                    'startDate', 'Bắt đầu',
                    localDateTime(data.startDate), 'datetime-local'
                ),

                field(
                    'endDate', 'Kết thúc',
                    localDateTime(data.endDate), 'datetime-local'
                ),

                field('reason', 'Lý do', data.reason),

                field(
                    'cost', 'Chi phí',
                    data.cost ?? 0, 'number'
                ),

                field(
                    'note', 'Ghi chú',
                    data.note, 'text', { required: false }
                )
            );

            if (item) {
                fields.push(
                    selectField(
                        'status',
                        'Trạng thái',
                        data.status,
                        [
                            ['scheduled', 'Đã lên lịch'],
                            ['processing', 'Đang thực hiện'],
                            ['completed', 'Hoàn thành'],
                            ['cancelled', 'Đã hủy']
                        ]
                    )
                );
            }
        }
    }

    if (page === 'bookings') {
        return chooseCourt(item);
    }

    if (page === 'reviews') {
        if (!item) {
            const result = await api('/bookings');

            const eligible = result.data.filter(b =>
                b.status === 'completed' &&
                b.customerConfirmed
            );

            if (!eligible.length) {
                throw new Error(
                    'Chưa có lịch đặt đủ điều kiện đánh giá'
                );
            }

            fields.push(
                selectField(
                    'bookingId',
                    'Lịch đặt sân',
                    eligible[0]._id,
                    eligible.map(b => [
                        b._id,
                        b.courtId?.name + ' - ' + b.bookingDate
                    ])
                )
            );
        }

        fields.push(
            field(
                'rating', 'Số sao',
                data.rating || 5, 'number',
                { min: 1, max: 5 }
            ),

            field(
                'comment', 'Nhận xét',
                data.comment, 'text', { required: false }
            )
        );
    }

    openEditor(
        item ? 'Cập nhật thông tin' : 'Thêm mới',
        fields,
        async payload => {
            if (payload.active !== undefined) {
                payload.active = payload.active === 'true';
            }

            if (page === 'maintenances') {
                payload.startDate += ':00+07:00';
                payload.endDate += ':00+07:00';
            }

            const result = await api(
                '/' + page + (item ? '/' + item._id : ''),
                item ? 'PUT' : 'POST',
                payload
            );

            await loadPage(page);
            notify(result.message || 'Lưu thành công');
        }
    );
}

// ============================
// CHỌN SÂN VÀ KHUNG GIỜ
// ============================

async function chooseCourt(existing = null) {
    const result = await api('/courts');

    const courts = result.data.filter(court =>
        court.status === 'active'
    );

    if (!courts.length) {
        throw new Error('Chưa có sân khả dụng');
    }

    openEditor(
        existing ? 'Đổi lịch đặt sân' : 'Chọn sân đặt lịch',
        [
            selectField(
                'courtId',
                'Sân thể thao',
                existing?.courtId?._id || courts[0]._id,
                courts.map(c => [c._id, c.name])
            ),

            field(
                'bookingDate',
                'Ngày đặt',
                existing?.bookingDate || '',
                'date'
            )
        ],

        async data => {
            const result = await api(
                '/courts/' + data.courtId +
                '/availability?date=' +
                encodeURIComponent(data.bookingDate)
            );

            bookingSlotForm(data, result.data, existing);

            return false;
        }
    );
}

function bookingSlotForm(data, slots, existing) {
    const oldSlot = existing?.timeSlotId?._id ||
        existing?.timeSlotId;

    const available = slots.filter(slot =>
        slot.available ||
        (
            slot.status === 'booked' &&
            data.bookingDate === existing?.bookingDate &&
            String(data.courtId) === String(existing?.courtId?._id) &&
            String(slot._id) === String(oldSlot)
        )
    );

    if (!available.length) {
        throw new Error('Không còn khung giờ trống');
    }

    openEditor(
        existing ? 'Chọn khung giờ mới' : 'Đặt sân thể thao',
        [
            selectField(
                'timeSlotId',
                'Khung giờ',
                available[0]._id,
                available.map(slot => [
                    slot._id,
                    slot.startTime + ' - ' +
                    slot.endTime + ' | ' + money(slot.price)
                ])
            ),

            field(
                'note',
                'Ghi chú',
                existing?.note || '',
                'text',
                { required: false }
            )
        ],

        async payload => {
            const result = await api(
                existing
                    ? '/bookings/' + existing._id
                    : '/bookings',
                existing ? 'PUT' : 'POST',
                {
                    ...data,
                    ...payload
                }
            );

            await loadPage('bookings');
            notify(result.message || 'Đặt sân thành công');
        }
    );
}

// ============================
// XEM KHUNG GIỜ TRỐNG
// ============================

function showAvailability(item) {
    openEditor('Kiểm tra sân trống', [
        field('date', 'Chọn ngày', '', 'date')
    ], async data => {
        const result = await api(
            '/courts/' + item._id +
            '/availability?date=' +
            encodeURIComponent(data.date)
        );

        $('content').innerHTML = `
            <div class="panel">
                <div class="panel-header">
                    <h2>${escapeHTML(item.name)}</h2>

                    <button id="backCourts" class="secondary">
                        Quay lại
                    </button>
                </div>

                <p>Ngày: ${escapeHTML(data.date)}</p>

                ${makeTable(
                    ['Bắt đầu', 'Kết thúc', 'Giá', 'Trạng thái'],
                    result.data.map(slot => [
                        slot.startTime,
                        slot.endTime,
                        money(slot.price),
                        statusNames[slot.status] || slot.status
                    ])
                )}
            </div>
        `;

        $('backCourts').onclick = () => loadPage('courts');
    });
}

// ============================
// ĐÁNH GIÁ SÂN
// ============================

function openReview(bookingId) {
    openEditor('Đánh giá sân', [
        field(
            'rating', 'Số sao', 5,
            'number', { min: 1, max: 5 }
        ),

        field(
            'comment', 'Nhận xét', '',
            'text', { required: false }
        )
    ], async data => {
        const result = await api('/reviews', 'POST', {
            bookingId,
            ...data
        });

        await loadPage('reviews');
        notify(result.message || 'Đánh giá thành công');
    });
}

// ============================
// HỒ SƠ CÁ NHÂN
// ============================

async function profile() {
    const result = await api('/profile');

    if (currentPage !== 'profile') return;

    user = result.data;

    $('content').innerHTML = `
        <div class="panel">
            <h2>Thông tin cá nhân</h2>

            <form id="profileForm">
                <label>Họ và tên</label>
                <input
                    id="fullName"
                    value="${escapeHTML(user.fullname)}"
                    required>

                <label>Email</label>
                <input
                    value="${escapeHTML(user.email)}"
                    readonly>

                <label>Số điện thoại</label>
                <input
                    id="phone"
                    value="${escapeHTML(user.phone)}">

                <label>Vai trò</label>
                <input
                    value="${isAdmin() ? 'Quản trị viên' : 'Khách hàng'}"
                    readonly>

                <br><br>

                <button class="primary" type="submit">
                    Cập nhật hồ sơ
                </button>
            </form>
        </div>
    `;

    $('profileForm').onsubmit = async event => {
        event.preventDefault();

        try {
            const result = await api('/profile', 'PUT', {
                fullname: $('fullName').value.trim(),
                phone: $('phone').value.trim()
            });

            user = result.data;
            $('userName').textContent = user.fullname;

            notify(result.message || 'Đã cập nhật hồ sơ');
        } catch (error) {
            notify(error.message, true);
        }
    };
}

// ============================
// KHÔI PHỤC PHIÊN ĐĂNG NHẬP
// ============================

async function restoreSession() {
    if (!token) return;

    try {
        const result = await api('/profile');

        user = result.data;
        startApp();
    } catch {
        logout();
    }
}

restoreSession();
