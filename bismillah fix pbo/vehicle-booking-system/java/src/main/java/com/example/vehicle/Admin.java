package com.example.vehicle;

/**
 * Admin class representing an administrator in the system.
 * Demonstrates Inheritance and Polymorphism - extends User and implements role()
 */
public class Admin extends User {

    public Admin(String id, String name) {
        super(id, name);
    }

    @Override
    public String role() {
        return "admin";
    }
}
