package com.parking.servlet;

import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.util.HashMap;
import java.util.Map;

public class FindCarServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String plate = req.getParameter("plate");
        if (plate == null || plate.trim().isEmpty()) {
            JsonUtil.sendError(resp, "Missing plate parameter");
            return;
        }
        
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            String sql = "SELECT ps.slot_id, ps.floor_number FROM active_parkings ap JOIN parking_slots ps ON ap.slot_id = ps.slot_id WHERE ap.plate_number = ?";
            try (var ps = conn.prepareStatement(sql)) {
                ps.setString(1, plate);
                var rs = ps.executeQuery();
                if (rs.next()) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("success", true);
                    response.put("slotId", rs.getInt("slot_id"));
                    response.put("floor", rs.getInt("floor_number"));
                    JsonUtil.sendSuccess(resp, response);
                } else {
                    JsonUtil.sendError(resp, "Vehicle not found in parking");
                }
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Search failed: " + e.getMessage());
        }
    }
}