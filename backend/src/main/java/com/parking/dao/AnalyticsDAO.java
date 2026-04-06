package com.parking.dao;

import java.sql.*;
import java.util.HashMap;
import java.util.Map;

public class AnalyticsDAO {
    
    public Map<Integer, Integer> getPeakHours(Connection conn) throws SQLException {
        Map<Integer, Integer> peak = new HashMap<>();
        String sql = "SELECT HOUR(entry_time) as hour, COUNT(*) as cnt FROM transactions GROUP BY HOUR(entry_time)";
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                peak.put(rs.getInt("hour"), rs.getInt("cnt"));
            }
        }
        return peak;
    }
    
    public Map<String, Integer> getOccupancyByUserType(Connection conn) throws SQLException {
        Map<String, Integer> occupancy = new HashMap<>();
        String sql = "SELECT user_type, COUNT(*) as cnt FROM active_parkings GROUP BY user_type";
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                occupancy.put(rs.getString("user_type"), rs.getInt("cnt"));
            }
        }
        return occupancy;
    }
    
    public double getTodayRevenue(Connection conn) throws SQLException {
        String sql = "SELECT SUM(fee_amount) as total FROM transactions WHERE DATE(exit_time) = CURDATE()";
        try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
            if (rs.next()) return rs.getDouble("total");
            return 0;
        }
    }
}