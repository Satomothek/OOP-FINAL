package com.example.vehicle;

/**
 * Abstract Vehicle class representing a vehicle in the system.
 * Demonstrates Inheritance (extends Entity), Encapsulation, and Polymorphism (abstract methods).
 * Specific vehicle types (Car, Motorcycle) extend this class.
 */
public abstract class Vehicle extends Entity {
    protected String title;
    protected String type;
    protected int seats;
    protected int price;
    protected String status;

    public Vehicle(String id, String title, String type, int seats, int price) {
        super(id);
        this.title = title;
        this.type = type;
        this.seats = seats;
        this.price = price;
        this.status = "available";
    }

    public String getTitle() {
        return title;
    }

    public String getType() {
        return type;
    }

    public int getSeats() {
        return seats;
    }

    public int getPrice() {
        return price;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
        setUpdatedAt();
    }

    public boolean isAvailable() {
        return "available".equals(status);
    }

    /**
     * Abstract method demonstrating Polymorphism.
     * Each vehicle subclass defines its own category name.
     */
    public abstract String getCategory();

    @Override
    public String toString() {
        return "Vehicle{" +
                "id='" + id + '\'' +
                ", title='" + title + '\'' +
                ", type='" + type + '\'' +
                ", seats=" + seats +
                ", price=" + price +
                ", status='" + status + '\'' +
                ", category='" + getCategory() + '\'' +
                '}';
    }
}