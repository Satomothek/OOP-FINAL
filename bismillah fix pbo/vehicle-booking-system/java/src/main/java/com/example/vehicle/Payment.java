package com.example.vehicle;

/**
 * Abstract Payment class representing a payment method.
 * Demonstrates OOP: Inheritance, Polymorphism (abstract method)
 */
public abstract class Payment extends Entity {
    protected String bookingId;
    protected double amount;
    protected String status; // pending, completed, failed
    protected String timestamp;

    public Payment(String id, String bookingId, double amount) {
        super(id);
        this.bookingId = bookingId;
        this.amount = amount;
        this.status = "pending";
        this.timestamp = java.time.LocalDateTime.now().toString();
    }

    public String getBookingId() {
        return bookingId;
    }

    public double getAmount() {
        return amount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
        this.setUpdatedAt();
    }

    public String getTimestamp() {
        return timestamp;
    }

    public String getPaymentMethod() {
        return this.getClass().getSimpleName();
    }

    /**
     * Abstract method for processing payment - subclasses must implement
     * Demonstrates Polymorphism
     */
    public abstract boolean process();

    /**
     * Check if payment is completed
     */
    public boolean isCompleted() {
        return "completed".equals(status);
    }

    /**
     * Check if payment is pending
     */
    public boolean isPending() {
        return "pending".equals(status);
    }

    /**
     * Check if payment failed
     */
    public boolean isFailed() {
        return "failed".equals(status);
    }
}
