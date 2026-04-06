package com.parking.dao;

import com.parking.model.UserProfile;
import java.sql.*;

public class UserDAO {
    
    public boolean registerUser(Connection conn, String plate, String name, String userType, String billingId) throws SQLException {
        String sql = "INSERT IGNORE INTO user_profiles (plate_number, driver_name, user_type, billing_id) VALUES (?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, plate);
            ps.setString(2, name);
            ps.setString(3, userType);
            ps.setString(4, billingId);
            int affected = ps.executeUpdate();
            return affected > 0;
        }
    }
    
    public UserProfile getUserByPlate(Connection conn, String plate) throws SQLException {
        String sql = "SELECT * FROM user_profiles WHERE plate_number = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, plate);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                UserProfile user = new UserProfile();
                user.setUserId(rs.getInt("user_id"));
                user.setPlateNumber(rs.getString("plate_number"));
                user.setDriverName(rs.getString("driver_name"));
                user.setUserType(rs.getString("user_type"));
                user.setBillingId(rs.getString("billing_id"));
                user.setCreatedAt(rs.getString("created_at"));
                return user;
            }
            return null;
        }
    }
}