package com.example.vehicle;

import java.util.LinkedHashMap;
import java.util.Map;

public class Booking extends Entity {
    private String customerId;
    private String customerName;
    private String vehicleId;
    private String date;
    private String time;
    private String vehicleTitle;
    private String vehicleType;
    private int vehicleSeats;
    private int vehiclePrice;
    private String lat;
    private String lng;
    private String status;
    private Payment payment;

    public Booking(String id, String customerId, String customerName, String vehicleId,
                   String date, String time, String createdAtStr, String vehicleTitle,
                   String vehicleType, int vehicleSeats, int vehiclePrice, String lat, String lng) {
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
        this.status = "pending";
    }

    public String getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getVehicleId() {
        return vehicleId;
    }

    public String getDate() {
        return date;
    }

    public String getTime() {
        return time;
    }

    public String getStatus() {
        return status;
    }

    public String getVehicleTitle() {
        return vehicleTitle;
    }

    public String getVehicleType() {
        return vehicleType;
    }

    public int getVehicleSeats() {
        return vehicleSeats;
    }

    public int getVehiclePrice() {
        return vehiclePrice;
    }

    public String getLat() {
        return lat;
    }

    public String getLng() {
        return lng;
    }

    public Payment getPayment() {
        return payment;
    }

    public void setPayment(Payment payment) {
        this.payment = payment;
        setUpdatedAt();
    }
    public void approve() {
        this.status = "approved";
        setUpdatedAt();
    }

    public void reject() {
        this.status = "rejected";
        setUpdatedAt();
    }

    public void setStatus(String status) {
        this.status = status;
        setUpdatedAt();
    }

    // Helper methods for status checking
    public boolean isPending() {
        return "pending".equals(status);
    }

    public boolean isApproved() {
        return "approved".equals(status);
    }

    public boolean isRejected() {
        return "rejected".equals(status);
    }

    /**
     * Convert booking to Map for JSON serialization.
     * Demonstrates encapsulation of data representation.
     */
    public Map<String, Object> toMap() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", id);

        Map<String, Object> customer = new LinkedHashMap<>();
        customer.put("id", customerId);
        customer.put("name", customerName);
        m.put("customer", customer);

        m.put("vehicleId", vehicleId);
        m.put("date", date);
        m.put("time", time);
        m.put("createdAt", createdAt);
        m.put("status", status);

        Map<String, Object> vehicle = new LinkedHashMap<>();
        vehicle.put("title", vehicleTitle);
        vehicle.put("type", vehicleType);
        vehicle.put("seats", vehicleSeats);
        vehicle.put("price", vehiclePrice);
        m.put("vehicle", vehicle);

        if (lat != null && lng != null && !lat.isEmpty() && !lng.isEmpty()) {
            Map<String, Object> location = new LinkedHashMap<>();
            location.put("lat", lat);
            location.put("lng", lng);
            m.put("location", location);
        }

        // Include payment info if exists
        if (payment != null) {
            Map<String, Object> paymentMap = new LinkedHashMap<>();
            paymentMap.put("id", payment.getId());
            paymentMap.put("method", payment.getPaymentMethod());
            paymentMap.put("amount", payment.getAmount());
            paymentMap.put("status", payment.getStatus());
            paymentMap.put("timestamp", payment.getTimestamp());
            m.put("payment", paymentMap);
        }

        return m;
    }

    @Override
    public String toString() {
        return "Booking{" +
                "id='" + id + '\'' +
                ", customerId='" + customerId + '\'' +
                ", vehicleId='" + vehicleId + '\'' +
                ", date='" + date + '\'' +
                ", status='" + status + '\'' +
                '}';
    }
}