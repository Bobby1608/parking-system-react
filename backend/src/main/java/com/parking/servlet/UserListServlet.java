package com.parking.servlet;

import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class UserListServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            String sql = "SELECT plate_number, driver_name, user_type, billing_id FROM user_profiles";
            List<Map<String, Object>> users = new ArrayList<>();
            try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
                while (rs.next()) {
                    Map<String, Object> user = new HashMap<>();
                    user.put("plate", rs.getString("plate_number"));
                    user.put("name", rs.getString("driver_name"));
                    user.put("userType", rs.getString("user_type"));
                    user.put("billingId", rs.getString("billing_id"));
                    users.add(user);
                }
            }
            Map<String, Object> response = new HashMap<>();
            response.put("users", users);
            JsonUtil.sendSuccess(resp, response);
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Failed to fetch users: " + e.getMessage());
        }
    }
}