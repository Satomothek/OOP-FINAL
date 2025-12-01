package com.example.vehicle;

/**
 * CashPayment - Concrete payment method for cash payments
 * Demonstrates OOP: Inheritance, Polymorphism (implements process())
 */
public class CashPayment extends Payment {

    public CashPayment(String id, String bookingId, double amount) {
        super(id, bookingId, amount);
    }

    /**
     * Process cash payment - always successful for demo
     */
    @Override
    public boolean process() {
        // In real system, this would integrate with payment gateway
        this.status = "completed";
        this.setUpdatedAt();
        return true;
    }

    @Override
    public String toString() {
        return "CashPayment{" +
                "id='" + this.getId() + '\'' +
                ", bookingId='" + bookingId + '\'' +
                ", amount=" + amount +
                ", status='" + status + '\'' +
                '}';
    }
}
