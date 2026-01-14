const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Подключаем CORS
app.use(cors());
app.use(express.json());

// Подключаемся к базе данных
mongoose.connect('mongodb://localhost:27017/grampus', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// Простая модель заказа
const Order = mongoose.model('Order', {
  customerName: String,
  customerPhone: String,
  customerEmail: String,
  products: Array,
  totalAmount: Number,
  status: { type: String, default: 'новый' },
  createdAt: { type: Date, default: Date.now }
});

// API для заказов
app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.json({ success: true, message: 'Заказ создан!', orderId: order._id });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Ошибка сервера' });
  }
});

// API для товаров (пример)
const products = [
  { id: 1, name: 'Футболка тренировочная Pro', price: 1500, category: 'tshirts' },
  { id: 2, name: 'Шорты беговые Elite', price: 1800, category: 'shorts' },
  { id: 3, name: 'Толстовка тренировочная', price: 2900, category: 'hoodies' }
];

app.get('/api/products', (req, res) => {
  res.json({ success: true, products });
});

// Раздаём фронтенд
app.use(express.static(path.join(__dirname, '../frontend')));

// Все остальные запросы -> фронтенд
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен: http://localhost:${PORT}`);
  console.log(`📁 Фронтенд: http://localhost:${PORT}/index.html`);
  console.log(`🔧 API: http://localhost:${PORT}/api/orders`);
});