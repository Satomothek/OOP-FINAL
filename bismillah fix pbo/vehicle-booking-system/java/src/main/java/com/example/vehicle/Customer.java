package com.example.vehicle;

/**
 * Customer class representing a regular user in the system.
 * Demonstrates Inheritance and Polymorphism - extends User and implements role()
 */
public class Customer extends User {

    public Customer(String id, String name) {
        super(id, name);
    }

    @Override
    public String role() {
        return "customer";
    }
}
