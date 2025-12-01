/**
 * Entity - Abstract base class for all domain objects
 * Demonstrates OOP: Encapsulation, base class for inheritance
 */
class Entity {
  constructor(id) {
    this.id = id;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  getId() {
    return this.id;
  }

  getCreatedAt() {
    return this.createdAt;
  }

  getUpdatedAt() {
    return this.updatedAt;
  }

  setUpdatedAt() {
    this.updatedAt = new Date();
  }

  equals(other) {
    if (!other || !other.getId) return false;
    return this.id === other.getId();
  }

  hashCode() {
    return this.id ? this.id.hashCode() : 0;
  }
}

/**
 * User - Abstract user class
 * Demonstrates OOP: Inheritance, Polymorphism (abstract role() method)
 */
class User extends Entity {
  constructor(id, name) {
    super(id);
    this.name = name;
  }

  getName() {
    return this.name;
  }

  setName(name) {
    this.name = name;
    this.setUpdatedAt();
  }

  // Abstract method - must be implemented by subclasses
  role() {
    throw new Error('role() must be implemented by subclass');
  }

  isAdmin() {
    return this.role() === 'admin';
  }

  isCustomer() {
    return this.role() === 'customer';
  }

  toString() {
    return `${this.constructor.name}{id='${this.id}', name='${this.name}', role='${this.role()}'}`;
  }
}

/**
 * Customer - Extends User
 * Demonstrates OOP: Inheritance, Polymorphism (implements role())
 */
class Customer extends User {
  role() {
    return 'customer';
  }
}

/**
 * Admin - Extends User
 * Demonstrates OOP: Inheritance, Polymorphism (implements role())
 */
class Admin extends User {
  role() {
    return 'admin';
  }
}

/**
 * Vehicle - Represents a vehicle
 * Demonstrates OOP: Encapsulation, immutable after creation
 */
class Vehicle extends Entity {
  constructor(id, title, type, seats, price) {
    super(id);
    this.title = title;
    this.type = type;
    this.seats = seats;
    this.price = price;
    this.status = 'available';
  }

  getTitle() {
    return this.title;
  }

  getType() {
    return this.type;
  }

  getSeats() {
    return this.seats;
  }

  getPrice() {
    return this.price;
  }

  getStatus() {
    return this.status;
  }

  setStatus(status) {
    this.status = status;
    this.setUpdatedAt();
  }

  isAvailable() {
    return this.status === 'available';
  }

  toString() {
    return `Vehicle{id='${this.id}', title='${this.title}', type='${this.type}', seats=${this.seats}, price=${this.price}, status='${this.status}'}`;
  }
}

/**
 * Booking - Represents a booking
 * Demonstrates OOP: Inheritance, Encapsulation (status management)
 */
class Booking extends Entity {
  constructor(id, customerId, customerName, vehicleId, date, time, vehicleTitle, vehicleType, vehicleSeats, vehiclePrice, lat, lng, payment = null) {
    super(id);
    this.customerId = customerId;
    this.customerName = customerName;
    this.vehicleId = vehicleId;
    this.date = date;
    this.time = time;
    this.vehicleTitle = vehicleTitle;
    this.vehicleType = vehicleType;
    this.vehicleSeats = vehicleSeats;
    this.vehiclePrice = vehiclePrice;
    this.lat = lat;
    this.lng = lng;
    this.status = 'pending';
    this.payment = payment; // New: payment object
  }

  getCustomerId() {
    return this.customerId;
  }

  getCustomerName() {
    return this.customerName;
  }

  getVehicleId() {
    return this.vehicleId;
  }

  getDate() {
    return this.date;
  }

  getTime() {
    return this.time;
  }

  getStatus() {
    return this.status;
  }

  getVehicleTitle() {
    return this.vehicleTitle;
  }

  getVehicleType() {
    return this.vehicleType;
  }

  getVehicleSeats() {
    return this.vehicleSeats;
  }

  getVehiclePrice() {
    return this.vehiclePrice;
  }

  getLat() {
    return this.lat;
  }

  getLng() {
    return this.lng;
  }

  getPayment() {
    return this.payment;
  }

  setPayment(payment) {
    this.payment = payment;
    this.setUpdatedAt();
  }

  // Status management methods (Encapsulation)
  approve() {
    this.status = 'approved';
    this.setUpdatedAt();
  }

  reject() {
    this.status = 'rejected';
    this.setUpdatedAt();
  }

  setStatus(status) {
    this.status = status;
    this.setUpdatedAt();
  }

  isPending() {
    return this.status === 'pending';
  }

  isApproved() {
    return this.status === 'approved';
  }

  isRejected() {
    return this.status === 'rejected';
  }

  toString() {
    return `Booking{id='${this.id}', customerId='${this.customerId}', vehicleId='${this.vehicleId}', date='${this.date}', status='${this.status}'}`;
  }
}

/**
 * Payment - Abstract payment class
 * Demonstrates OOP: Inheritance, Polymorphism (abstract process() method)
 */
class Payment extends Entity {
  constructor(id, bookingId, amount) {
    super(id);
    this.bookingId = bookingId;
    this.amount = amount;
    this.status = 'pending';
    this.timestamp = new Date().toISOString();
  }

  getBookingId() {
    return this.bookingId;
  }

  getAmount() {
    return this.amount;
  }

  getStatus() {
    return this.status;
  }

  setStatus(status) {
    this.status = status;
    this.setUpdatedAt();
  }

  getTimestamp() {
    return this.timestamp;
  }

  getPaymentMethod() {
    return this.constructor.name;
  }

  // Abstract method - must be implemented by subclasses
  process() {
    throw new Error('process() must be implemented by subclass');
  }

  isCompleted() {
    return this.status === 'completed';
  }

  isPending() {
    return this.status === 'pending';
  }

  isFailed() {
    return this.status === 'failed';
  }

  toString() {
    return `${this.getPaymentMethod()}{id='${this.id}', bookingId='${this.bookingId}', amount=${this.amount}, status='${this.status}'}`;
  }
}

/**
 * CashPayment - Concrete payment method for cash
 * Demonstrates OOP: Inheritance, Polymorphism (implements process())
 */
class CashPayment extends Payment {
  process() {
    // Cash payment always succeeds in this demo
    this.status = 'completed';
    this.setUpdatedAt();
    return true;
  }
}

/**
 * WalletPayment - Concrete payment method for e-wallet
 * Demonstrates OOP: Inheritance, Polymorphism (implements process())
 */
class WalletPayment extends Payment {
  constructor(id, bookingId, amount, walletProvider = 'gopay') {
    super(id, bookingId, amount);
    this.walletProvider = walletProvider;
  }

  getWalletProvider() {
    return this.walletProvider;
  }

  process() {
    // Simulate wallet payment: 95% success rate for testing
    const success = Math.random() > 0.05;
    this.status = success ? 'completed' : 'failed';
    this.setUpdatedAt();
    return success;
  }

  toString() {
    return `WalletPayment{id='${this.id}', bookingId='${this.bookingId}', amount=${this.amount}, provider='${this.walletProvider}', status='${this.status}'}`;
  }
}

/**
 * Mapper - Utility class to convert JSON from API to domain objects
 * Demonstrates OOP: Utility/Helper class pattern
 */
class Mapper {
  static toVehicle(json) {
    if (!json) return null;
    const v = new Vehicle(json.id, json.title, json.type, json.seats, json.price);
    if (json.status) v.setStatus(json.status);
    return v;
  }

  static toUser(json) {
    if (!json) return null;
    if (json.role === 'admin') {
      return new Admin(json.id, json.name);
    } else {
      return new Customer(json.id, json.name);
    }
  }

  static toBooking(json) {
    if (!json) return null;
    const vehicle = json.vehicle || {};
    
    // Create payment object if present in response
    let payment = null;
    if (json.payment) {
      const paymentData = json.payment;
      if (paymentData.method === 'CashPayment') {
        payment = new CashPayment(paymentData.id, json.id, paymentData.amount);
      } else if (paymentData.method === 'WalletPayment') {
        payment = new WalletPayment(paymentData.id, json.id, paymentData.amount, 'gopay');
      }
      if (payment) {
        payment.setStatus(paymentData.status);
      }
    }
    
    const b = new Booking(
      json.id,
      json.customer?.id || json.customerId,
      json.customer?.name || json.customerName,
      json.vehicleId,
      json.date,
      json.time,
      vehicle.title,
      vehicle.type,
      vehicle.seats,
      vehicle.price,
      json.location?.lat || '',
      json.location?.lng || '',
      payment
    );
    if (json.status) b.setStatus(json.status);
    return b;
  }
}

/**
 * BookingService - Service for booking operations
 * Demonstrates OOP: Service class pattern for business logic
 */
class BookingService {
  constructor(apiUrl = 'http://localhost:8000') {
    this.apiUrl = apiUrl;
  }

  async createBooking(name, vehicleId, date, time, lat = '', lng = '', paymentMethod = 'cash', walletProvider = 'gopay') {
    try {
      const response = await fetch(`${this.apiUrl}/api/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, vehicleId, date, time, lat, lng, paymentMethod, walletProvider }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || 'Booking creation failed');
      }

      const data = await response.json();
      return Mapper.toBooking(data.booking);
    } catch (err) {
      throw new Error('Booking creation error: ' + err.message);
    }
  }

  async getBookings() {
    try {
      const response = await fetch(`${this.apiUrl}/api/bookings`, {
        credentials: 'include'
      });

      if (!response.ok) throw new Error('Failed to fetch bookings');

      const bookings = await response.json();
      return bookings.map(b => Mapper.toBooking(b));
    } catch (err) {
      console.warn('Bookings fetch failed:', err);
      return [];
    }
  }

  async approveBooking(bookingId) {
    return this.updateBookingStatus(bookingId, 'approve');
  }

  async rejectBooking(bookingId) {
    return this.updateBookingStatus(bookingId, 'reject');
  }

  async returnVehicle(bookingId) {
    try {
      const response = await fetch(`${this.apiUrl}/api/book/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || 'Return failed');
      }

      const data = await response.json();
      return Mapper.toBooking(data.booking);
    } catch (err) {
      throw new Error('Booking return error: ' + err.message);
    }
  }

  async updateBookingStatus(bookingId, action) {
    try {
      const response = await fetch(`${this.apiUrl}/api/book/decision`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId, action }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || 'Decision failed');
      }

      const data = await response.json();
      return Mapper.toBooking(data.booking);
    } catch (err) {
      throw new Error('Booking decision error: ' + err.message);
    }
  }
}

/**
 * VehicleService - Service for vehicle operations
 * Demonstrates OOP: Service class pattern
 */
class VehicleService {
  constructor(apiUrl = 'http://localhost:8000') {
    this.apiUrl = apiUrl;
  }

  async getVehicles() {
    try {
      const response = await fetch(`${this.apiUrl}/api/vehicles`);
      if (!response.ok) throw new Error('Failed to fetch vehicles');

      const vehicles = await response.json();
      return vehicles.map(v => Mapper.toVehicle(v));
    } catch (err) {
      console.warn('Vehicles fetch failed:', err);
      return [];
    }
  }

  async getAvailableVehicles() {
    const vehicles = await this.getVehicles();
    return vehicles.filter(v => v.isAvailable());
  }
}

/**
 * AuthService - Service for authentication operations
 * Demonstrates OOP: Service class pattern
 */
class AuthService {
  constructor(apiUrl = 'http://localhost:8000') {
    this.apiUrl = apiUrl;
  }

  async login(username, password, role) {
    try {
      const response = await fetch(`${this.apiUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, role }),
        credentials: 'include'
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.reason || 'Login failed');
      }

      const data = await response.json();
      return Mapper.toUser(data.user);
    } catch (err) {
      throw new Error('Login error: ' + err.message);
    }
  }

  async logout() {
    try {
      await fetch(`${this.apiUrl}/api/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (err) {
      console.warn('Logout request failed:', err);
    }
  }

  async getCurrentUser() {
    try {
      const response = await fetch(`${this.apiUrl}/api/me`, {
        credentials: 'include'
      });

      if (!response.ok) return null;

      const data = await response.json();
      if (data.authenticated && data.user) {
        return Mapper.toUser(data.user);
      }
      return null;
    } catch (err) {
      console.warn('Auth check failed:', err);
      return null;
    }
  }
}
