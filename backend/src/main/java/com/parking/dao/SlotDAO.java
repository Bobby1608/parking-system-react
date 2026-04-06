package com.parking.dao;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.sql.Types;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.parking.model.ActiveParking;

public class SlotDAO {
    
    public Integer getAvailableSlotForType(Connection conn, String slotType) throws SQLException {
        String sql = "SELECT MIN(slot_id) FROM parking_slots WHERE slot_type = ? AND is_occupied = FALSE";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, slotType);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                int id = rs.getInt(1);
                return rs.wasNull() ? null : id;
            }
            return null;
        }
    }
    
    /**
     * occupySlot: Now stripped of Transaction logic. 
     * The Servlet handles commit/rollback.
     */
    public void occupySlot(Connection conn, int slotId, String plate, String vehicleType, 
                           String driverName, String userType, boolean isValet, 
                           LocalDateTime prepaidExitTime) throws SQLException {
        
        // Step 1: Insert into active_parkings
        String insertActive = "INSERT INTO active_parkings (slot_id, plate_number, vehicle_type, driver_name, user_type, entry_time, prepaid_exit_time, is_valet) VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(insertActive)) {
            ps.setInt(1, slotId);
            ps.setString(2, plate);
            ps.setString(3, vehicleType);
            ps.setString(4, driverName);
            ps.setString(5, userType);
            
            if (prepaidExitTime != null) {
                ps.setTimestamp(6, Timestamp.valueOf(prepaidExitTime));
            } else {
                ps.setNull(6, Types.TIMESTAMP);
            }
            
            ps.setBoolean(7, isValet);
            ps.executeUpdate();
        }
        
        // Step 2: Update parking_slots
        String updateSlot = "UPDATE parking_slots SET is_occupied = TRUE WHERE slot_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(updateSlot)) {
            ps.setInt(1, slotId);
            ps.executeUpdate();
        }
        // No conn.commit() or setAutoCommit here!
    }
    
    /**
     * freeSlot: Now stripped of Transaction logic.
     * The Servlet handles commit/rollback.
     */
    public void freeSlot(Connection conn, int slotId) throws SQLException {
        // Step 1: Remove from active_parkings
        String deleteActive = "DELETE FROM active_parkings WHERE slot_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(deleteActive)) {
            ps.setInt(1, slotId);
            ps.executeUpdate();
        }
        
        // Step 2: Mark slot as available
        String updateSlot = "UPDATE parking_slots SET is_occupied = FALSE WHERE slot_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(updateSlot)) {
            ps.setInt(1, slotId);
            ps.executeUpdate();
        }
        // No conn.commit() or setAutoCommit here!
    }
    
    public List<Object> getAllSlotsStatus(Connection conn) throws SQLException {
        List<Object> slots = new ArrayList<>();
        String sql = "SELECT ps.slot_id, ps.floor_number, ps.slot_type, ps.is_occupied, ps.is_reserved, " +
                     "ap.plate_number, ap.prepaid_exit_time, ap.is_validated " +
                     "FROM parking_slots ps LEFT JOIN active_parkings ap ON ps.slot_id = ap.slot_id";
        
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                boolean overstay = false;
                String plateNumber = rs.getString("plate_number"); 
                
                if (rs.getBoolean("is_occupied") && plateNumber != null) {
                    Timestamp prepaid = rs.getTimestamp("prepaid_exit_time");
                    boolean validated = rs.getBoolean("is_validated");
                    if (prepaid != null && !validated && prepaid.toLocalDateTime().isBefore(LocalDateTime.now())) {
                        overstay = true;
                    }
                }
                
                Map<String, Object> slotData = new HashMap<>();
                slotData.put("slotId", rs.getInt("slot_id"));
                slotData.put("floor", rs.getInt("floor_number"));
                slotData.put("slotType", rs.getString("slot_type"));
                slotData.put("isOccupied", rs.getBoolean("is_occupied"));
                slotData.put("isReserved", rs.getBoolean("is_reserved"));
                slotData.put("isOverstay", overstay);
                slotData.put("plate", plateNumber);
                slots.add(slotData);
            }
        }
        return slots;
    }
    
    public ActiveParking getSlotDetails(Connection conn, int slotId) throws SQLException {
        String sql = "SELECT * FROM active_parkings WHERE slot_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, slotId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                ActiveParking ap = new ActiveParking();
                ap.setParkingId(rs.getInt("parking_id"));
                ap.setSlotId(rs.getInt("slot_id"));
                ap.setPlateNumber(rs.getString("plate_number"));
                ap.setVehicleType(rs.getString("vehicle_type"));
                ap.setDriverName(rs.getString("driver_name"));
                ap.setUserType(rs.getString("user_type"));
                
                Timestamp entry = rs.getTimestamp("entry_time");
                if (entry != null) ap.setEntryTime(entry.toLocalDateTime());
                
                Timestamp prepaid = rs.getTimestamp("prepaid_exit_time");
                if (prepaid != null) ap.setPrepaidExitTime(prepaid.toLocalDateTime());
                
                ap.setIsValidated(rs.getBoolean("is_validated"));
                ap.setIsValet(rs.getBoolean("is_valet"));
                return ap;
            }
            return null;
        }
    }
}