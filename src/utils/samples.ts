export const samples = {
  javascript: `function calculateTotal(items) {
  return items.reduce((acc, item) => {
    const price = item.price * (1 - item.discount);
    return acc + price;
  }, 0);
}

class ShoppingCart {
  constructor() {
    this.items = [];
    this.total = 0;
  }

  addItem(item) {
    this.items.push(item);
    this.updateTotal();
  }

  updateTotal() {
    this.total = calculateTotal(this.items);
  }

  async checkout() {
    console.log("Processing checkout...");
    const response = await fetch("/api/checkout", {
      method: "POST",
      body: JSON.stringify(this.items)
    });
    return response.ok;
  }
}

const cart = new ShoppingCart();
cart.addItem({ name: 'Apple', price: 1.2, discount: 0.1 });
cart.addItem({ name: 'Banana', price: 0.8, discount: 0 });

console.log(\`Total: \${cart.total}\`);`,

  python: `import math

def calculate_total(items):
    """Calculate the total price with discount."""
    total = 0
    for item in items:
        price = item['price'] * (1 - item.get('discount', 0))
        total += price
    return total

class Cart:
    def __init__(self):
        self.items = []
        self.total = 0

    def add_item(self, item):
        self.items.append(item)
        self.total = calculate_total(self.items)

    def get_summary(self):
        return f"Items: {len(self.items)}, Total: {self.total:.2f}"

# Example usage:
cart = Cart()
cart.add_item({'name': 'Apple', 'price': 1.2, 'discount': 0.1})
cart.add_item({'name': 'Banana', 'price': 0.8})

print(cart.get_summary())`,

  html: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Theme Preview</title>
    <link rel="stylesheet" href="style.css">
    <style>
        .container { max-width: 800px; margin: 0 auto; }
        .btn { padding: 10px 20px; background: var(--accent); }
    </style>
</head>
<body>
    <div id="app" class="container">
        <header>
            <h1>Product Dashboard</h1>
            <nav>
                <ul>
                    <li><a href="#">Home</a></li>
                    <li><a href="#">Settings</a></li>
                </ul>
            </nav>
        </header>
        <main>
            <section class="grid">
                <div class="card">Item 1</div>
                <div class="card">Item 2</div>
            </section>
        </main>
    </div>
    <script src="main.js"></script>
</body>
</html>`,

  css: `:root {
  --primary: #6366f1;
  --bg: #09090b;
  --text: #ffffff;
}

.preview-container {
  display: flex;
  flex-direction: column;
  background-color: var(--bg);
  color: var(--text);
  border-radius: 8px;
  overflow: hidden;
}

.tab-bar {
  display: flex;
  background-color: rgba(255, 255, 255, 0.05);
  height: 35px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.tab {
  padding: 0 16px;
  display: flex;
  align-items: center;
  font-size: 11px;
  cursor: pointer;
  color: rgba(255, 255, 255, 0.6);
  transition: all 0.2s ease;
}

.tab.active {
  color: var(--text);
  background: rgba(255, 255, 255, 0.02);
}

.editor-content {
  padding: 20px;
  font-family: 'SF Mono', monospace;
  line-height: 1.3;
}`
};

export type Language = keyof typeof samples;
