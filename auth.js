(function () {
    const USERS_KEY = 'furnitureUsers';
    const SESSION_KEY = 'furnitureCurrentUser';

    function getUsers() {
        try {
            const users = JSON.parse(localStorage.getItem(USERS_KEY));
            return Array.isArray(users) ? users : [];
        } catch (error) {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function normalize(value) {
        return String(value || '').trim();
    }

    function normalizeEmail(value) {
        return normalize(value).toLowerCase();
    }

    function normalizePhone(value) {
        return normalize(value).replace(/[\s-]/g, '');
    }

    const FurnitureAPI = {
        async register({ name, email, phone, password }) {
            name = normalize(name);
            email = normalizeEmail(email);
            phone = normalizePhone(phone);
            password = normalize(password);

            if (!name || !email || !phone || password.length < 6) {
                throw new Error('Vui lòng nhập đầy đủ thông tin và mật khẩu tối thiểu 6 ký tự.');
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new Error('Email không hợp lệ.');
            }
            if (!/^\d{9,11}$/.test(phone)) {
                throw new Error('Số điện thoại phải có 9 đến 11 chữ số.');
            }

            const users = getUsers();
            if (users.some(user => user.email === email)) {
                throw new Error('Email này đã được đăng ký.');
            }
            if (users.some(user => user.phone === phone)) {
                throw new Error('Số điện thoại này đã được đăng ký.');
            }

            const user = { name, email, phone, password };
            users.push(user);
            saveUsers(users);
            localStorage.setItem(SESSION_KEY, JSON.stringify(user));
            return { success: true, user: { name, email, phone } };
        },

        async login({ email, password }) {
            email = normalizeEmail(email);
            password = normalize(password);

            if (!email || !password) {
                throw new Error('Vui lòng nhập email và mật khẩu.');
            }

            const user = getUsers().find(item =>
                item.email === email &&
                item.password === password
            );
            if (!user) {
                throw new Error('Email hoặc mật khẩu không đúng.');
            }

            localStorage.setItem(SESSION_KEY, JSON.stringify(user));
            return {
                success: true,
                user: { name: user.name, email: user.email, phone: user.phone }
            };
        },

        async updateProfile({ name, email, phone, password, coverImage, avatarImage }) {
            const currentUser = this.getCurrentUser();
            if (!currentUser) {
                throw new Error('Bạn cần đăng nhập để cập nhật hồ sơ.');
            }

            name = normalize(name);
            email = normalizeEmail(email);
            phone = normalizePhone(phone);
            password = normalize(password);

            if (!name || !email || !phone || password.length < 6) {
                throw new Error('Vui lòng nhập đầy đủ thông tin và mật khẩu tối thiểu 6 ký tự.');
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                throw new Error('Email không hợp lệ.');
            }
            if (!/^\d{9,11}$/.test(phone)) {
                throw new Error('Số điện thoại phải có 9 đến 11 chữ số.');
            }

            const users = getUsers();
            if (users.some(user => user.email === email && user.email !== currentUser.email)) {
                throw new Error('Email này đã được sử dụng.');
            }
            if (users.some(user => user.phone === phone && user.phone !== currentUser.phone)) {
                throw new Error('Số điện thoại này đã được sử dụng.');
            }

            const updatedUser = {
                name,
                email,
                phone,
                password,
                coverImage: coverImage === undefined ? currentUser.coverImage || '' : coverImage,
                avatarImage: avatarImage === undefined ? currentUser.avatarImage || '' : avatarImage
            };
            const updatedUsers = users.map(user =>
                user.email === currentUser.email && user.phone === currentUser.phone
                    ? updatedUser
                    : user
            );

            saveUsers(updatedUsers);
            localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
            return {
                success: true,
                user: {
                    name,
                    email,
                    phone,
                    coverImage: updatedUser.coverImage,
                    avatarImage: updatedUser.avatarImage
                }
            };
        },

        getCurrentUser() {
            try {
                return JSON.parse(localStorage.getItem(SESSION_KEY));
            } catch (error) {
                return null;
            }
        },

        logout() {
            localStorage.removeItem(SESSION_KEY);
        }
    };

    window.FurnitureAPI = FurnitureAPI;

    function showStatus(element, message, type) {
        element.className = `alert alert-${type} py-2 mb-0`;
        element.textContent = message;
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async event => {
            event.preventDefault();
            const status = document.getElementById('register-status');
            try {
                await FurnitureAPI.register({
                    name: document.getElementById('name').value,
                    email: document.getElementById('email').value,
                    phone: document.getElementById('phone').value,
                    password: document.getElementById('password').value
                });
                showStatus(status, 'Đăng ký thành công! Đang chuyển đến trang profile...', 'success');
                setTimeout(() => window.location.href = 'profile.html', 700);
            } catch (error) {
                showStatus(status, error.message, 'danger');
            }
        });
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async event => {
            event.preventDefault();
            const status = document.getElementById('login-status');
            try {
                await FurnitureAPI.login({
                    email: document.getElementById('email').value,
                    password: document.getElementById('password').value
                });
                showStatus(status, 'Đăng nhập thành công! Đang chuyển đến trang profile...', 'success');
                setTimeout(() => window.location.href = 'profile.html', 700);
            } catch (error) {
                showStatus(status, error.message, 'danger');
            }
        });
    }
})();
