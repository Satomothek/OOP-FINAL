package com.example.vehicle;

import java.util.List;

/**
 * Generic repository interface for data access operations.
 * Follows the Repository pattern for abstraction of data layer.
 */
public interface Repository<T extends Entity> {
    void save(T entity);

    T findById(String id);

    List<T> findAll();

    void update(T entity);

    void delete(String id);

    boolean exists(String id);
}
