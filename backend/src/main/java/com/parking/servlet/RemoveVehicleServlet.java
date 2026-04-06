package com.parking.servlet;

import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import com.google.gson.Gson;
import com.parking.dao.SlotDAO;
import com.parking.dao.TransactionDAO;
import com.parking.util.BillingEngine;
import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class RemoveVehicleServlet extends HttpServlet {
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
            String activeSql = "SELECT slot_id, entry_time FROM active_parkings WHERE plate_number = ?";
            int slotId = -1;
            LocalDateTime entryTime = null;
            
            try (var ps = conn.prepareStatement(activeSql)) {
                ps.setString(1, plate);
                var rs = ps.executeQuery();
                if (rs.next()) {
                    slotId = rs.getInt("slot_id");
                    entryTime = rs.getTimestamp("entry_time").toLocalDateTime();
                } else {
                    JsonUtil.sendError(resp, "No active parking found for this plate");
                    return;
                }
            }
            
            BillingEngine.BillResult bill = BillingEngine.calculateExitFee(conn, plate);
            
            // FIX: Enforce a base fee of at least ₹50 for 0-minute test exits
            double finalFee = Math.max(50.0, bill.getFeeAmount());
            
            TransactionDAO transactionDAO = new TransactionDAO();
            
            // Pass the adjusted finalFee instead of the raw calculated one
            transactionDAO.insertTransaction(conn, plate, slotId, entryTime, LocalDateTime.now(),
                    bill.getHoursParked(), finalFee, bill.getFeeType(), bill.isValet());
            
            SlotDAO slotDAO = new SlotDAO();
            
            // Safe Rollback Catch just in case SlotDAO operations fail here
            try {
                slotDAO.freeSlot(conn, slotId);
            } catch (SQLException e) {
                if (conn != null && !conn.getAutoCommit()) {
                    conn.rollback();
                }
                throw e;
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Vehicle removed successfully");
            response.put("fee", finalFee); // Ensure the frontend receipt shows the forced minimum
            response.put("feeType", bill.getFeeType());
            response.put("hoursParked", bill.getHoursParked());
            response.put("billingId", bill.getBillingId());
            response.put("isValet", bill.isValet());
            JsonUtil.sendSuccess(resp, response);
            
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Removal failed: " + e.getMessage());
        }
    }
}