const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const crypto = require('crypto');

const app = express();

app.use(cors());
app.use(express.json());

const orders = {};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS
  }
});

app.get('/', (req, res) => {
  res.send('Kubki Server OK');
});

app.post('/api/order', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'No email' });
  }
  const orderId = crypto.randomUUID();
  orders[orderId] = { email: email, status: 'pending', code: null };
  res.json({ orderId: orderId });
});

app.get('/api/order/:id', (req, res) => {
  const order = orders[req.params.id];
  if (!order) {
    return res.status(404).json({ error: 'Not found' });
  }
  res.json({ status: order.status, code: order.code });
});

app.post('/api/confirm/:id', (req, res) => {
  const order = orders[req.params.id];
  if (!order) {
    return res.status(404).json({ error: 'Not found' });
  }
  const code = 'KUBKI-' + crypto.randomBytes(4).toString('hex').toUpperCase();
  order.code = code;
  order.status = 'fulfilled';
  transporter.sendMail({
    from: process.env.GMAIL_USER,
    to: order.email,
    subject: 'Ваш код доступа к игре Кубки',
    text: 'Ваш код доступа: ' + code
  }, function(err) {
    if (err) {
      console.log('Ошибка отправки письма:', err);
    }
  });
  res.json({ ok: true, code: code });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, function() {
  console.log('Server running on port ' + PORT);
});
