package com.example.vehicle;

/**
 * WalletPayment - Concrete payment method for wallet/e-wallet payments
 * Demonstrates OOP: Inheritance, Polymorphism (implements process())
 */
public class WalletPayment extends Payment {
    private String walletProvider; // gopay, ovo, dana, etc

    public WalletPayment(String id, String bookingId, double amount, String walletProvider) {
        super(id, bookingId, amount);
        this.walletProvider = walletProvider;
    }

    public String getWalletProvider() {
        return walletProvider;
    }

    /**
     * Process wallet payment - simulates payment gateway
     */
    @Override
    public boolean process() {
        // In real system, this would call wallet provider API
        // For demo, high success rate (95%) to minimize failures in testing
        boolean success = Math.random() > 0.05; // 95% success rate
        this.status = success ? "completed" : "failed";
        this.setUpdatedAt();
        return success;
    }

    @Override
    public String toString() {
        return "WalletPayment{" +
                "id='" + this.getId() + '\'' +
                ", bookingId='" + bookingId + '\'' +
                ", amount=" + amount +
                ", walletProvider='" + walletProvider + '\'' +
                ", status='" + status + '\'' +
                '}';
    }
}
