from flask import Flask, jsonify, request, render_template, redirect
from flask_bcrypt import Bcrypt
from flask_mysqldb import MySQL

app = Flask(__name__)
app.config['SECRET_KEY'] = 'ecommerce_secret_key'


# MYSQL CONFIG
app.config['MYSQL_HOST'] = '127.0.0.1'
app.config['MYSQL_PORT'] = 3306
app.config['MYSQL_USER'] = 'root'
app.config['MYSQL_PASSWORD'] = 'Mysql@123'
app.config['MYSQL_DB'] = 'ecommerce_db'

mysql = MySQL(app)
bcrypt = Bcrypt(app)

# SIGNUP ROUTE
@app.route('/signup', methods=['GET', 'POST'])
def signup():

    # OPEN SIGNUP PAGE
    if request.method == 'GET':
        return render_template('signup.html')

    # HANDLE FORM SUBMISSION
    if request.method == 'POST':

        # GET FORM DATA
        name = request.form['name']
        email = request.form['email']
        password = request.form['password']

        # HASH PASSWORD
        hashed_password = bcrypt.generate_password_hash(password).decode('utf-8')

        # CREATE CURSOR
        cur = mysql.connection.cursor()

        # INSERT USER
        cur.execute(
            "INSERT INTO users(name, email, password) VALUES(%s, %s, %s)",
            (name, email, hashed_password)
        )

        # SAVE CHANGES
        mysql.connection.commit()

        # CLOSE CURSOR
        cur.close()

        # REDIRECT
        return redirect('/signup')


# LOGIN ROUTE
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'GET':
        return render_template('login.html')
    return redirect('/')


# HOME PAGE
@app.route('/')
def home():
    return render_template('index.html')

# GET ALL PRODUCTS API
@app.route('/products', methods=['GET'])
def get_products():
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM products")
    products = cur.fetchall()
    cur.close()

    product_list = []
    for product in products:
        item = {
            "product_id": product[0],
            "name": product[1],
            "price": float(product[2]) if product[2] is not None else None,
            "stock": product[3],
            "image": product[4],
            "description": product[5]
        }
        if len(product) > 6:
            item["category"] = product[6]
        product_list.append(item)

    return jsonify(product_list)

@app.route('/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    cur = mysql.connection.cursor()
    cur.execute("SELECT * FROM products WHERE product_id = %s", (product_id,))
    product = cur.fetchone()
    cur.close()

    if not product:
        return jsonify({"error": "Product not found"}), 404

    item = {
        "product_id": product[0],
        "name": product[1],
        "price": float(product[2]) if product[2] is not None else None,
        "stock": product[3],
        "image": product[4],
        "description": product[5]
    }
    if len(product) > 6:
        item["category"] = product[6]

    return jsonify(item)

@app.route('/products/add', methods=['POST'])
def add_product():
    data = request.get_json()
    name = data.get('name')
    price = data.get('price')

    if not name or price is None:
        return jsonify({"error": "Missing product information"}), 400

    cur = mysql.connection.cursor()
    cur.execute("INSERT INTO products (name, price) VALUES (%s, %s)", (name, price))
    mysql.connection.commit()
    cur.close()

    return jsonify({"message": "Product added successfully"}), 201

@app.route('/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    cur = mysql.connection.cursor()
    cur.execute("DELETE FROM products WHERE product_id = %s", (product_id,))
    mysql.connection.commit()
    cur.close()
    return jsonify({"message": "Product deleted successfully"})

if __name__ == '__main__':
    app.run(debug=True)