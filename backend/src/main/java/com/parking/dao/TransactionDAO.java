package com.parking.dao;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class TransactionDAO {
    
    public void insertTransaction(Connection conn, String plate, int slotId, LocalDateTime entryTime, 
                                  LocalDateTime exitTime, double durationHours, double feeAmount, 
                                  String feeType, boolean isValet) throws SQLException {
        String sql = "INSERT INTO transactions (plate_number, slot_id, entry_time, exit_time, duration_hours, fee_amount, fee_type, is_valet) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, plate);
            ps.setInt(2, slotId);
            ps.setTimestamp(3, Timestamp.valueOf(entryTime));
            ps.setTimestamp(4, Timestamp.valueOf(exitTime));
            ps.setDouble(5, durationHours);
            ps.setDouble(6, feeAmount);
            ps.setString(7, feeType);
            ps.setBoolean(8, isValet);
            ps.executeUpdate();
        }
    }
    
    public double getTotalRevenue(Connection conn) throws SQLException {
        String sql = "SELECT SUM(fee_amount) as total FROM transactions";
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
            if (rs.next()) return rs.getDouble("total");
            return 0;
        }
    }
    
    public List<Map<String, Object>> getRevenueByDay(Connection conn, int days) throws SQLException {
        List<Map<String, Object>> result = new ArrayList<>();
        String sql = "SELECT DATE(exit_time) as date, SUM(fee_amount) as revenue FROM transactions WHERE exit_time >= DATE_SUB(NOW(), INTERVAL ? DAY) GROUP BY DATE(exit_time) ORDER BY date DESC";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, days);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Map<String, Object> row = new HashMap<>();
                row.put("date", rs.getString("date"));
                row.put("revenue", rs.getDouble("revenue"));
                result.add(row);
            }
        }
        return result;
    }
}