package com.example.vehicle;

/**
 * Demo application showing OOP principles in Vehicle Booking System.
 * Demonstrates Inheritance, Polymorphism, Encapsulation, and Abstraction.
 */
public class Main {
    public static void main(String[] args) {
        System.out.println("=== Vehicle Booking System Demo ===\n");
        
        // Demonstrate User Hierarchy (Inheritance + Polymorphism)
        System.out.println("--- User Management (Inheritance & Polymorphism) ---");
        User customer = new Customer("U001", "John Doe");
        User admin = new Admin("A001", "Admin Smith");
        
        System.out.println("Customer: " + customer.getName() + " (Role: " + customer.role() + ")");
        System.out.println("Admin: " + admin.getName() + " (Role: " + admin.role() + ")");
        System.out.println("Is Customer admin? " + customer.isAdmin());
        System.out.println("Is Admin admin? " + admin.isAdmin() + "\n");
        
        // Demonstrate Booking with status management (Encapsulation)
        System.out.println("--- Booking Management (Encapsulation) ---");
        Booking booking = new Booking(
            "B001", 
            customer.getId(),
            customer.getName(),
            "V001",
            "2025-12-15",
            "09:00",
            "2025-12-01",
            "Toyota Avanza",
            "MPV",
            7,
            350000,
            "-6.200000",
            "106.816666"
        );
        
        System.out.println("Booking ID: " + booking.getId());
        System.out.println("Customer: " + booking.getCustomerName());
        System.out.println("Vehicle: " + booking.getVehicleTitle());
        System.out.println("Date: " + booking.getDate() + " at " + booking.getTime());
        System.out.println("Status: " + booking.getStatus());
        System.out.println("Is Pending? " + booking.isPending() + "\n");
        
        // Demonstrate status transitions
        System.out.println("--- Status Transitions (Method Encapsulation) ---");
        booking.approve();
        System.out.println("After approve - Status: " + booking.getStatus());
        System.out.println("Is Approved? " + booking.isApproved());
        
        // Create another booking to demonstrate rejection
        Booking booking2 = new Booking(
            "B002",
            customer.getId(), 
            customer.getName(),
            "V002",
            "2025-12-16",
            "10:00",
            "2025-12-01",
            "Honda Brio",
            "Hatchback",
            5,
            250000,
            "-6.210000",
            "106.810000"
        );
        booking2.reject();
        System.out.println("Booking 2 - Status: " + booking2.getStatus());
        System.out.println("Is Rejected? " + booking2.isRejected() + "\n");
        
        System.out.println("=== OOP Demo Complete ===");
    }
}