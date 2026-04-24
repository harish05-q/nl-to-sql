// ============================================================
// Database Seeder — Demo Data
// ============================================================
import Database from 'better-sqlite3';

export function seedDatabase(db: Database.Database) {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      country TEXT NOT NULL,
      age INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      stock INTEGER DEFAULT 0,
      rating REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      total_amount REAL NOT NULL,
      status TEXT DEFAULT 'completed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  // Seed users
  const users = [
    ['Alice Johnson', 'alice@example.com', 'USA', 28],
    ['Bob Smith', 'bob@example.com', 'UK', 34],
    ['Priya Sharma', 'priya@example.com', 'India', 26],
    ['Hans Mueller', 'hans@example.com', 'Germany', 41],
    ['Yuki Tanaka', 'yuki@example.com', 'Japan', 30],
    ['Carlos Silva', 'carlos@example.com', 'Brazil', 37],
    ['Emma Wilson', 'emma@example.com', 'USA', 29],
    ['Raj Patel', 'raj@example.com', 'India', 33],
    ['Sophie Martin', 'sophie@example.com', 'UK', 25],
    ['Kenji Nakamura', 'kenji@example.com', 'Japan', 44],
    ['Maria Garcia', 'maria@example.com', 'Brazil', 31],
    ['Thomas Brown', 'thomas@example.com', 'Germany', 38],
    ['Ananya Gupta', 'ananya@example.com', 'India', 27],
    ['James Lee', 'james@example.com', 'USA', 42],
    ['Sakura Ito', 'sakura@example.com', 'Japan', 23],
    ['Lucas Ferreira', 'lucas@example.com', 'Brazil', 35],
    ['Charlotte Davis', 'charlotte@example.com', 'UK', 29],
    ['Friedrich Weber', 'friedrich@example.com', 'Germany', 46],
    ['Deepika Reddy', 'deepika@example.com', 'India', 32],
    ['Michael Chen', 'michael@example.com', 'USA', 36],
    ['Aiko Yamamoto', 'aiko@example.com', 'Japan', 28],
    ['Pedro Santos', 'pedro@example.com', 'Brazil', 39],
    ['Oliver Taylor', 'oliver@example.com', 'UK', 31],
    ['Vikram Singh', 'vikram@example.com', 'India', 40],
    ['Emily White', 'emily@example.com', 'USA', 24],
    ['Hiroshi Sato', 'hiroshi@example.com', 'Japan', 47],
    ['Ana Costa', 'ana@example.com', 'Brazil', 33],
    ['David Wilson', 'david@example.com', 'Germany', 37],
    ['Neha Kapoor', 'neha@example.com', 'India', 26],
    ['Sarah Miller', 'sarah@example.com', 'USA', 30],
  ];

  const insertUser = db.prepare(
    'INSERT INTO users (name, email, country, age, created_at) VALUES (?, ?, ?, ?, ?)'
  );

  const userDates = generateDates(30, 180);
  users.forEach((u, i) => {
    insertUser.run(u[0], u[1], u[2], u[3], userDates[i]);
  });

  // Seed products
  const products = [
    ['Wireless Headphones', 'Electronics', 79.99, 150, 4.5],
    ['Smart Watch Pro', 'Electronics', 249.99, 80, 4.7],
    ['USB-C Hub', 'Electronics', 39.99, 200, 4.2],
    ['Bluetooth Speaker', 'Electronics', 59.99, 120, 4.4],
    ['Cotton T-Shirt', 'Clothing', 24.99, 300, 4.1],
    ['Denim Jeans', 'Clothing', 49.99, 180, 4.3],
    ['Running Shoes', 'Clothing', 89.99, 90, 4.6],
    ['Winter Jacket', 'Clothing', 129.99, 60, 4.5],
    ['JavaScript Guide', 'Books', 34.99, 250, 4.8],
    ['Data Science Handbook', 'Books', 44.99, 160, 4.6],
    ['Design Patterns', 'Books', 39.99, 140, 4.4],
    ['AI Revolution', 'Books', 29.99, 200, 4.3],
    ['Coffee Maker', 'Home', 69.99, 100, 4.2],
    ['Desk Lamp', 'Home', 34.99, 170, 4.0],
    ['Yoga Mat', 'Sports', 29.99, 220, 4.5],
    ['Dumbbells Set', 'Sports', 59.99, 85, 4.3],
    ['Resistance Bands', 'Sports', 19.99, 300, 4.1],
    ['Water Bottle', 'Sports', 14.99, 400, 4.4],
    ['Standing Desk', 'Home', 299.99, 40, 4.7],
    ['Mechanical Keyboard', 'Electronics', 109.99, 110, 4.6],
  ];

  const insertProduct = db.prepare(
    'INSERT INTO products (name, category, price, stock, rating, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const productDates = generateDates(20, 365);
  products.forEach((p, i) => {
    insertProduct.run(p[0], p[1], p[2], p[3], p[4], productDates[i]);
  });

  // Seed orders
  const statuses = ['completed', 'completed', 'completed', 'pending', 'shipped', 'cancelled'];
  const insertOrder = db.prepare(
    'INSERT INTO orders (user_id, product_id, quantity, total_amount, status, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const orderDates = generateDates(100, 90);
  for (let i = 0; i < 100; i++) {
    const userId = Math.floor(Math.random() * 30) + 1;
    const productId = Math.floor(Math.random() * 20) + 1;
    const quantity = Math.floor(Math.random() * 5) + 1;
    const price = products[productId - 1][2] as number;
    const total = Math.round(price * quantity * 100) / 100;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    insertOrder.run(userId, productId, quantity, total, status, orderDates[i]);
  }
}

function generateDates(count: number, maxDaysAgo: number): string[] {
  const dates: string[] = [];
  const now = Date.now();
  for (let i = 0; i < count; i++) {
    const daysAgo = Math.floor(Math.random() * maxDaysAgo);
    const date = new Date(now - daysAgo * 86400000);
    dates.push(date.toISOString().replace('T', ' ').substring(0, 19));
  }
  return dates;
}
