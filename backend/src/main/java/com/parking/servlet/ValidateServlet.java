package com.parking.servlet;

import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.util.HashMap;
import java.util.Map;
import com.google.gson.Gson;

public class ValidateServlet extends HttpServlet {
    private final Gson gson = new Gson();
    
    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        BufferedReader reader = req.getReader();
        Map<String, Object> requestBody = gson.fromJson(reader, Map.class);
        String plate = (String) requestBody.get("plate");
        
        if (plate == null) {
            JsonUtil.sendError(resp, "Missing plate number");
            return;
        }
        
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            String sql = "UPDATE active_parkings SET is_validated = TRUE WHERE plate_number = ?";
            try (var ps = conn.prepareStatement(sql)) {
                ps.setString(1, plate);
                int updated = ps.executeUpdate();
                if (updated > 0) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("success", true);
                    response.put("message", "Parking validated successfully");
                    JsonUtil.sendSuccess(resp, response);
                } else {
                    JsonUtil.sendError(resp, "No active parking found for this plate");
                }
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Validation failed: " + e.getMessage());
        }
    }
}