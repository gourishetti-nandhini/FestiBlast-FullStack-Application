const mysql = require('mysql2');
require('dotenv').config();
const db = mysql.createConnection({ host: process.env.DB_HOST, user: process.env.DB_USER, password: process.env.DB_PASSWORD, database: process.env.DB_NAME });

db.connect(err => { if(err) { console.error('Connect error:', err); process.exit(1); }});

// Step 1: Alter supplier enum to add 'Others'
db.query("ALTER TABLE products MODIFY COLUMN supplier ENUM('Standard','Local','Premium','Others')", (err) => {
  if(err) { console.error('Alter error:', err); db.end(); return; }
  console.log('Step 1: Enum altered to include Others');

  // Step 2: Delete garbage test product
  db.query('DELETE FROM products WHERE product_id=6', (err) => {
    if(err) console.error('Delete error:', err);
    else console.log('Step 2: Test product deleted');

    // Step 3: Fix image_url for existing products
    const fixes = [
      ['/images/rocket_cracker.png', 1],
      ['/images/flower_pot.png', 2],
      ['/images/sparklers.png', 3],
      ['/images/ground_chakkar.png', 4],
      ['/images/ground_chakkar.png', 5],
    ];
    let done = 0;
    fixes.forEach(([url, id]) => {
      db.query('UPDATE products SET image_url=? WHERE product_id=?', [url, id], (err) => {
        if(err) console.error('Update error for id', id, err);
        done++;
        if(done === fixes.length) {
          console.log('Step 3: Image URLs fixed for existing products');
          insertNewProducts();
        }
      });
    });
  });
});

function insertNewProducts() {
  const newProducts = [
    // Standard (5 products)
    ['Golden Sparklers Pack', 'Premium golden sparklers that emit brilliant golden sparks for 60 seconds. Perfect for celebrations.', 1, 150.00, 100, '/images/sparklers.png', 'In Stock', 'Standard'],
    ['Sky Rocket Deluxe', 'High-flying rocket that bursts into a gorgeous red starburst at 120 feet altitude.', 1, 599.00, 45, '/images/rocket_cracker.png', 'In Stock', 'Standard'],
    ['Color Fountain Pot', 'Large flower pot emitting multi-color sparks up to 10 feet high. Burns for 45 seconds.', 2, 280.00, 60, '/images/flower_pot.png', 'In Stock', 'Standard'],
    ['Gift Box Combo Family', 'Assorted family combo with sparklers, rockets, flower pots and chakkars. Great value pack.', 3, 999.00, 30, '/images/gift_box.png', 'In Stock', 'Standard'],
    ['Gold Anar Deluxe', 'Premium large anar emitting thick golden sparks reaching spectacular heights for Diwali.', 3, 399.00, 55, '/images/gold_anar.png', 'In Stock', 'Standard'],
    // Local (5 products)
    ['Bijli Crackers 50 Pack', 'Traditional red sound crackers in pack of 50. Sharp snapping sound and kids-safe design.', 4, 80.00, 200, '/images/sparklers.png', 'In Stock', 'Local'],
    ['Ladi Crackers 1000 Wala', 'Majestic sequence of 1000 interconnected sound crackers. Continuous thrilling cascade of snaps.', 4, 499.00, 40, '/images/rocket_cracker.png', 'In Stock', 'Local'],
    ['Sutli Bomb', 'Jute-twine wrapped sound bomb famous for extra loud high-impact explosion.', 1, 299.00, 25, '/images/rocket_cracker.png', 'In Stock', 'Local'],
    ['Pencil Crackers Set', 'Colorful pencil crackers that shoot sparks into the air with a whistling sound.', 2, 180.00, 80, '/images/pencil_cracker.png', 'In Stock', 'Local'],
    ['Whistling Pencils Pack', 'Pack of whistling pencil crackers with multi-color effects. Fun for all ages.', 2, 220.00, 70, '/images/whistling_pencils.png', 'In Stock', 'Local'],
    // Others (5 products)
    ['Red Devil Rocket', 'Launches high into the sky bursting into crimson star canopy with micro crackling sparks.', 1, 599.00, 35, '/images/rocket_cracker.png', 'In Stock', 'Others'],
    ['Silver Salutes Rocket', 'Vertical shot rocket that bursts with intense silver flash followed by crisp explosion.', 1, 349.00, 20, '/images/rocket_cracker.png', 'In Stock', 'Others'],
    ['Color Pencil Premium', 'Premium color pencil crackers with extended whistling and bright multi-color effects.', 2, 250.00, 65, '/images/color_pencils.png', 'In Stock', 'Others'],
    ['Hydro Bomb Special', 'Waterproof high-decibel sound bomb with crisp heavy impact upon detonation.', 4, 249.00, 15, '/images/rocket_cracker.png', 'Low Stock', 'Others'],
    ['Jumbo Gift Box Premium', 'Premium jumbo gift box with exclusive assortment of top-selling fireworks.', 3, 1499.00, 10, '/images/gift_box.png', 'In Stock', 'Others'],
  ];

  const sql = 'INSERT INTO products (product_name, description, category_id, price, stock, image_url, status, supplier) VALUES ?';
  db.query(sql, [newProducts], (err, result) => {
    if(err) console.error('Insert error:', err);
    else console.log('Step 4: Inserted', result.affectedRows, 'new products successfully!');
    db.end();
    console.log('All done!');
  });
}
