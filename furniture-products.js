(function () {
    const PRODUCTS_KEY = 'furnitureProducts';
    const PRODUCTS_API_URL = 'https://script.google.com/macros/s/AKfycby4CoTec15sKCcr7ysUCIo5R8YrvCyCKtpKO1zoO2fJBOmylSks4Ssoi9RPQGJoi4WT/exec';

    function getCachedProducts() {
        try {
            const products = JSON.parse(localStorage.getItem(PRODUCTS_KEY));
            return Array.isArray(products) ? products : [];
        } catch (error) {
            return [];
        }
    }

    async function getAll() {
        try {
            const response = await fetch(PRODUCTS_API_URL);
            if (!response.ok) {
                throw new Error(`API trả về lỗi HTTP ${response.status}.`);
            }

            const result = await response.json();
            if (result.status !== 'ok' || !Array.isArray(result.data)) {
                throw new Error('Dữ liệu sản phẩm từ API không đúng định dạng.');
            }

            localStorage.setItem(PRODUCTS_KEY, JSON.stringify(result.data));
            return result.data;
        } catch (error) {
            const cachedProducts = getCachedProducts();
            if (cachedProducts.length) return cachedProducts;
            throw new Error(`Không tải được sản phẩm: ${error.message}`);
        }
    }

    window.FurnitureProducts = {
        getAll,
        async getByKey(key) {
            const products = await getAll();
            return products.find(product => product.key === key) || null;
        }
    };
})();
