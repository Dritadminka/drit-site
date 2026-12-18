import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const root = import.meta.dirname;

export default defineConfig({
  root: resolve(root, 'src'),
  publicDir: resolve(root, 'public'),
  base: './',
  resolve: {
    alias: { '@data': resolve(root, 'data') }
  },
  server: {
    allowedHosts: ['degrease-cozily-geek.ngrok-free.dev'],
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
    fs: { allow: [root] }
  },
  build: {
    outDir: resolve(root, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(root, 'src/index.html'),
        laptops: resolve(root, 'src/laptops.html'),
        phones: resolve(root, 'src/phones.html'),
        kitchen: resolve(root, 'src/kitchen.html'),
        household: resolve(root, 'src/household.html'),
        tv: resolve(root, 'src/tv.html'),
        audio: resolve(root, 'src/audio.html'),
        gadgets: resolve(root, 'src/gadgets.html'),
        gaming: resolve(root, 'src/gaming.html'),
        energy: resolve(root, 'src/energy.html'),
        beauty: resolve(root, 'src/beauty.html'),
        dishes: resolve(root, 'src/dishes.html'),
        chem: resolve(root, 'src/chem.html'),
        cart: resolve(root, 'src/cart.html'),
        cartSingle: resolve(root, 'src/cart-single.html'),
        checkout: resolve(root, 'src/checkout.html'),
        product: resolve(root, 'src/product.html'),
        compare: resolve(root, 'src/compare.html'),
        wishlist: resolve(root, 'src/wishlist.html'),
        orders: resolve(root, 'src/orders.html'),
        admin: resolve(root, 'src/admin.html')
      }
    }
  }
});
