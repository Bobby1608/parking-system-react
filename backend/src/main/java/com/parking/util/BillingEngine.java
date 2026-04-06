package com.parking.util;

import com.parking.model.ActiveParking;
import com.parking.model.UserProfile;
import java.sql.*;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

public class BillingEngine {
    
    public static class BillResult {
        private double feeAmount;
        private String feeType;
        private double hoursParked;
        private boolean isValet;
        private String billingId;
        
        public BillResult(double feeAmount, String feeType, double hoursParked, boolean isValet, String billingId) {
            this.feeAmount = feeAmount;
            this.feeType = feeType;
            this.hoursParked = hoursParked;
            this.isValet = isValet;
            this.billingId = billingId;
        }
        
        public double getFeeAmount() { return feeAmount; }
        public String getFeeType() { return feeType; }
        public double getHoursParked() { return hoursParked; }
        public boolean isValet() { return isValet; }
        public String getBillingId() { return billingId; }
    }
    
    public static BillResult calculateExitFee(Connection conn, String plate) throws SQLException {
        ActiveParking active = new ActiveParking();
        
        // Block 1: Load active parking (Safe Try-With-Resources)
        String activeSql = "SELECT * FROM active_parkings WHERE plate_number = ?";
        try (PreparedStatement ps = conn.prepareStatement(activeSql)) {
            ps.setString(1, plate);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) {
                    throw new SQLException("No active parking found for plate: " + plate);
                }
                active.setParkingId(rs.getInt("parking_id"));
                active.setSlotId(rs.getInt("slot_id"));
                active.setPlateNumber(rs.getString("plate_number"));
                active.setVehicleType(rs.getString("vehicle_type"));
                active.setDriverName(rs.getString("driver_name"));
                active.setUserType(rs.getString("user_type"));
                active.setEntryTime(rs.getTimestamp("entry_time").toLocalDateTime());
                if (rs.getTimestamp("prepaid_exit_time") != null) {
                    active.setPrepaidExitTime(rs.getTimestamp("prepaid_exit_time").toLocalDateTime());
                }
                active.setIsValidated(rs.getBoolean("is_validated"));
                active.setIsValet(rs.getBoolean("is_valet"));
            }
        }
        
        // Block 2: Load user profile if exists (Safe Try-With-Resources)
        UserProfile user = null;
        String userSql = "SELECT * FROM user_profiles WHERE plate_number = ?";
        try (PreparedStatement ps = conn.prepareStatement(userSql)) {
            ps.setString(1, plate);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    user = new UserProfile();
                    user.setUserId(rs.getInt("user_id"));
                    user.setPlateNumber(rs.getString("plate_number"));
                    user.setDriverName(rs.getString("driver_name"));
                    user.setUserType(rs.getString("user_type"));
                    user.setBillingId(rs.getString("billing_id"));
                }
            }
        }
        
        // Block 3: Load billing config (Safe Try-With-Resources)
        Map<String, Double> config = new HashMap<>();
        String configSql = "SELECT config_key, config_value FROM billing_config";
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(configSql)) {
            while (rs.next()) {
                config.put(rs.getString("config_key"), rs.getDouble("config_value"));
            }
        }
        
        double bikeRate = config.getOrDefault("BIKE_RATE", 20.0);
        double carRate = config.getOrDefault("CAR_RATE", 50.0);
        double truckRate = config.getOrDefault("TRUCK_RATE", 100.0);
        double valetFee = config.getOrDefault("VALET_FEE", 150.0);
        double overstayMultiplier = config.getOrDefault("OVERSTAY_MULTIPLIER", 2.0);
        double validationHours = config.getOrDefault("VALIDATION_HOURS", 2.0);
        
        double baseRate;
        switch (active.getVehicleType().toUpperCase()) {
            case "BIKE": baseRate = bikeRate; break;
            case "TRUCK": baseRate = truckRate; break;
            default: baseRate = carRate;
        }
        
        LocalDateTime now = LocalDateTime.now();
        Duration duration = Duration.between(active.getEntryTime(), now);
        double hoursParked = duration.toMinutes() / 60.0;
        
        double fee = 0;
        String feeType;
        String billingId = (user != null) ? user.getBillingId() : null;
        boolean isValet = active.getIsValet();
        
        if ("RESIDENT".equalsIgnoreCase(active.getUserType()) || "STAFF".equalsIgnoreCase(active.getUserType())) {
            fee = 0;
            feeType = "EXEMPT";
        } else if ("HOTEL".equalsIgnoreCase(active.getUserType())) {
            fee = hoursParked * baseRate;
            if (isValet) fee += valetFee;
            feeType = "HOTEL_BILL";
        } else {
            if (active.getPrepaidExitTime() != null && now.isBefore(active.getPrepaidExitTime()) && !active.getIsValidated()) {
                fee = 0;
                feeType = "PREPAID";
            } else {
                double overstayHours = hoursParked;
                if (active.getIsValidated()) {
                    overstayHours = Math.max(0, hoursParked - validationHours);
                }
                fee = overstayHours * baseRate * overstayMultiplier;
                if (isValet) fee += valetFee;
                feeType = "OVERSTAY";
            }
        }
        
        return new BillResult(fee, feeType, hoursParked, isValet, billingId);
    }
}