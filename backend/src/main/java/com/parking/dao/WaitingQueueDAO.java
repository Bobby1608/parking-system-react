package com.parking.dao;

import com.parking.model.WaitingQueueEntry;
import java.sql.*;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

public class WaitingQueueDAO {
    
    public void addToQueue(Connection conn, String plate, String name, String vehicleType, String slotType) throws SQLException {
        String sql = "INSERT INTO waiting_queue (plate_number, driver_name, vehicle_type, slot_type, queued_at) VALUES (?, ?, ?, ?, NOW())";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, plate);
            ps.setString(2, name);
            ps.setString(3, vehicleType);
            ps.setString(4, slotType);
            ps.executeUpdate();
        }
    }
    
    public WaitingQueueEntry getNextInQueue(Connection conn, String slotType) throws SQLException {
        String sql = "SELECT * FROM waiting_queue WHERE slot_type = ? AND is_served = FALSE ORDER BY queued_at ASC LIMIT 1";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, slotType);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                WaitingQueueEntry entry = new WaitingQueueEntry();
                entry.setQueueId(rs.getInt("queue_id"));
                entry.setPlateNumber(rs.getString("plate_number"));
                entry.setDriverName(rs.getString("driver_name"));
                entry.setVehicleType(rs.getString("vehicle_type"));
                entry.setSlotType(rs.getString("slot_type"));
                entry.setQueuedAt(rs.getTimestamp("queued_at").toLocalDateTime());
                entry.setServed(rs.getBoolean("is_served"));
                return entry;
            }
            return null;
        }
    }
    
    public void markServed(Connection conn, int queueId) throws SQLException {
        String sql = "UPDATE waiting_queue SET is_served = TRUE WHERE queue_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, queueId);
            ps.executeUpdate();
        }
    }
    
    public Map<String, Integer> getQueueCounts(Connection conn) throws SQLException {
        Map<String, Integer> counts = new HashMap<>();
        String sql = "SELECT slot_type, COUNT(*) as cnt FROM waiting_queue WHERE is_served = FALSE GROUP BY slot_type";
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                counts.put(rs.getString("slot_type"), rs.getInt("cnt"));
            }
        }
        return counts;
    }
}