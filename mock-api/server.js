
const jsonServer = require('json-server');

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(middlewares);
server.use(jsonServer.bodyParser);

// GET inventory with current stock and movement history
server.get('/api/inventory', (req, res) => {
  const products = router.db.get('products').value();
  const movements = router.db.get('inventoryMovements').value();

  const inventory = products.map((product) => ({
    productId: product.id,
    productName: product.name,
    sku: product.sku,
    availableStock: product.quantity,
    lowStockThreshold: 10,
    movements: movements.filter(
      (movement) => movement.productId === product.id
    )
  }));

  res.json(inventory);
});

// ADD or REDUCE stock
server.post('/api/inventory/adjust', (req, res) => {
  const { productId, type, quantity, note } = req.body;

  const amount = Number(quantity);
  const product = router.db
    .get('products')
    .find({ id: Number(productId) })
    .value();

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  if (!['ADD', 'REDUCE'].includes(type) || !Number.isInteger(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Invalid stock adjustment' });
  }

  if (type === 'REDUCE' && product.quantity < amount) {
    return res.status(400).json({ message: 'Insufficient stock available' });
  }

  const previousStock = product.quantity;
  const newStock = type === 'ADD'
    ? previousStock + amount
    : previousStock - amount;

  router.db
    .get('products')
    .find({ id: Number(productId) })
    .assign({ quantity: newStock })
    .write();

  const movement = {
    id: Date.now(),
    productId: product.id,
    type,
    quantity: amount,
    previousStock,
    newStock,
    note: note || '',
    date: new Date().toISOString()
  };

  router.db.get('inventoryMovements').push(movement).write();

  res.json({
    message: 'Inventory updated successfully',
    productId: product.id,
    previousStock,
    newStock,
    movement
  });
});

// Standard product and category CRUD routes
server.use('/api', router);

server.listen(5000, () => {
  console.log('Mock API running at http://localhost:5000');
});
