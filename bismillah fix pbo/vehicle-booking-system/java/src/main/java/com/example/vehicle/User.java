package com.example.vehicle;

/**
 * Abstract User class representing a system user.
 * Implements inheritance with specific roles (Admin, Customer).
 * Demonstrates OOP: Inheritance, Encapsulation, Polymorphism (abstract method)
 */
public abstract class User extends Entity {
    protected String name;

    public User(String id, String name) {
        super(id);
        this.name = name;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
        setUpdatedAt();
    }

    /**
     * Abstract method for role definition.
     * Demonstrates Polymorphism - each subclass defines its own role.
     */
    public abstract String role();

    /**
     * Helper methods for role checking (polymorphic behavior)
     */
    public boolean isAdmin() {
        return "admin".equalsIgnoreCase(role());
    }

    public boolean isCustomer() {
        return "customer".equalsIgnoreCase(role());
    }

    @Override
    public String toString() {
        return getClass().getSimpleName() + "{" +
                "id='" + id + '\'' +
                ", name='" + name + '\'' +
                ", role='" + role() + '\'' +
                '}';
    }
}