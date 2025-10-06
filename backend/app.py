from flask import Flask, request, jsonify
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity
from flask_cors import CORS
from dotenv import load_dotenv
import os
from models import db, User, Contact

load_dotenv()
app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('SQLALCHEMY_DATABASE_URI')
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')

db.init_app(app)
JWTManager(app)
CORS(app)  # Allow React frontend

with app.app_context():
    db.create_all()

# Register/Login
@app.route('/register', methods=['POST'])
def register():
    data = request.json
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'msg': 'User exists'}), 400
    user = User(email=data['email'])
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()
    return jsonify({'msg': 'User created'})

@app.route('/login', methods=['POST'])
def login():
    data = request.json
    user = User.query.filter_by(email=data['email']).first()
    if user and user.check_password(data['password']):
        access_token = create_access_token(identity=user.id)
        return jsonify({'access_token': access_token})
    return jsonify({'msg': 'Invalid credentials'}), 401

# Protected contact endpoints
@app.route('/contacts', methods=['GET'])
@jwt_required()
def get_contacts():
    user_id = get_jwt_identity()
    contacts = Contact.query.filter_by(user_id=user_id).all()
    return jsonify([{'id': c.id, 'name': c.name, 'email': c.email, 'phone': c.phone} for c in contacts])

@app.route('/contacts', methods=['POST'])
@jwt_required()
def add_contact():
    user_id = get_jwt_identity()
    data = request.json
    contact = Contact(name=data['name'], email=data['email'], phone=data['phone'], user_id=user_id)
    db.session.add(contact)
    db.session.commit()
    return jsonify({'msg': 'Contact added'})

@app.route('/contacts/<int:id>', methods=['PUT'])
@jwt_required()
def update_contact(id):
    user_id = get_jwt_identity()
    contact = Contact.query.filter_by(id=id, user_id=user_id).first()
    if not contact:
        return jsonify({'msg': 'Contact not found'}), 404
    data = request.json
    contact.name = data.get('name', contact.name)
    contact.email = data.get('email', contact.email)
    contact.phone = data.get('phone', contact.phone)
    db.session.commit()
    return jsonify({'msg': 'Contact updated'})

@app.route('/contacts/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_contact(id):
    user_id = get_jwt_identity()
    contact = Contact.query.filter_by(id=id, user_id=user_id).first()
    if not contact:
        return jsonify({'msg': 'Contact not found'}), 404
    db.session.delete(contact)
    db.session.commit()
    return jsonify({'msg': 'Contact deleted'})

if __name__ == '__main__':
    app.run(debug=True)