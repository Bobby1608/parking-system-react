package com.parking.servlet;

import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.parking.dao.SlotDAO;
import com.parking.dao.UserDAO;
import com.parking.dao.WaitingQueueDAO;
import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class ParkVehicleServlet extends HttpServlet {
    private final Gson gson = new Gson();
    // FIX: Relaxed regex matching the frontend
    private static final Pattern PLATE_PATTERN = Pattern.compile("^[A-Z0-9]{3,15}$", Pattern.CASE_INSENSITIVE);

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        BufferedReader reader = req.getReader();
        JsonObject requestBody = gson.fromJson(reader, JsonObject.class);

        String plate = requestBody.has("plate") ? requestBody.get("plate").getAsString() : null;
        String vehicleType = requestBody.has("type") ? requestBody.get("type").getAsString() : null;
        String name = requestBody.has("name") ? requestBody.get("name").getAsString() : null;
        Double duration = requestBody.has("duration") ? requestBody.get("duration").getAsDouble() : null;
        Boolean valet = requestBody.has("valet") ? requestBody.get("valet").getAsBoolean() : false;
        int queueId = requestBody.has("queueId") ? requestBody.get("queueId").getAsInt() : 0;

        if (plate == null || plate.trim().isEmpty()) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Plate number is required");
            return;
        }
        plate = plate.trim().toUpperCase();
        if (!PLATE_PATTERN.matcher(plate).matches()) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Invalid plate format.");
            return;
        }
        if (vehicleType == null || vehicleType.trim().isEmpty()) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Vehicle type is required");
            return;
        }
        vehicleType = vehicleType.trim().toUpperCase();
        if (!vehicleType.matches("BIKE|CAR|TRUCK")) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Vehicle type must be BIKE, CAR, or TRUCK");
            return;
        }
        if (duration != null && (duration < 1 || duration > 24)) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Duration must be between 1 and 24 hours");
            return;
        }

        try (Connection conn = DBConnection.getInstance().getConnection()) {
            UserDAO userDAO = new UserDAO();
            var user = userDAO.getUserByPlate(conn, plate);
            if (user == null) {
                userDAO.registerUser(conn, plate, (name != null ? name : "Guest"), "GUEST", "N/A");
                user = userDAO.getUserByPlate(conn, plate);
            }
            String userType = user.getUserType();
            String driverName = (name != null && !name.isEmpty()) ? name : user.getDriverName();

            String checkActiveSql = "SELECT COUNT(*) FROM active_parkings WHERE plate_number = ?";
            try (PreparedStatement ps = conn.prepareStatement(checkActiveSql)) {
                ps.setString(1, plate);
                ResultSet rs = ps.executeQuery();
                if (rs.next() && rs.getInt(1) > 0) {
                    resp.setStatus(HttpServletResponse.SC_CONFLICT);
                    JsonUtil.sendError(resp, "Vehicle " + plate + " is already parked in the system.");
                    return;
                }
            }

            String slotType;
            if ("BIKE".equalsIgnoreCase(vehicleType)) {
                slotType = "BIKE";
            } else if ("TRUCK".equalsIgnoreCase(vehicleType)) {
                slotType = "TRUCK";
            } else {
                switch (userType.toUpperCase()) {
                    case "RESIDENT": slotType = "CAR_RESIDENT"; break;
                    case "HOTEL": slotType = "CAR_HOTEL"; break;
                    case "STAFF": slotType = "STAFF"; break;
                    default: slotType = "CAR_GUEST";
                }
            }

            SlotDAO slotDAO = new SlotDAO();
            Integer slotId = slotDAO.getAvailableSlotForType(conn, slotType);

            if (slotId != null) {
                conn.setAutoCommit(false);
                try {
                    LocalDateTime prepaidExit = null;
                    if ("GUEST".equalsIgnoreCase(userType) && duration != null && duration > 0) {
                        prepaidExit = LocalDateTime.now().plusSeconds((long)(duration * 3600));
                    }
                    slotDAO.occupySlot(conn, slotId, plate, vehicleType, driverName, userType, valet, prepaidExit);

                    if (queueId > 0) {
                        String updateQueueSql = "UPDATE waiting_queue SET is_served = TRUE WHERE queue_id = ?";
                        try (PreparedStatement ps = conn.prepareStatement(updateQueueSql)) {
                            ps.setInt(1, queueId);
                            ps.executeUpdate();
                        }
                    }

                    conn.commit();

                    Map<String, Object> response = new HashMap<>();
                    response.put("success", true);
                    response.put("message", "Vehicle parked successfully");
                    response.put("slotId", slotId);
                    response.put("floor", getFloorForSlot(conn, slotId));
                    response.put("fee", valet ? "Valet fee applies at exit" : "Parking started");
                    JsonUtil.sendSuccess(resp, response);

                } catch (SQLException e) {
                    // FIX: Safe rollback check
                    if (conn != null && !conn.getAutoCommit()) {
                        conn.rollback();
                    }
                    throw e;
                } finally {
                    conn.setAutoCommit(true);
                }

            } else {
                String checkQueueSql = "SELECT COUNT(*) FROM waiting_queue WHERE plate_number = ? AND is_served = FALSE";
                try (PreparedStatement ps = conn.prepareStatement(checkQueueSql)) {
                    ps.setString(1, plate);
                    ResultSet rs = ps.executeQuery();
                    if (rs.next() && rs.getInt(1) > 0) {
                        resp.setStatus(HttpServletResponse.SC_CONFLICT);
                        JsonUtil.sendError(resp, "Vehicle " + plate + " is already in the waiting queue.");
                        return;
                    }
                }

                WaitingQueueDAO queueDAO = new WaitingQueueDAO();
                queueDAO.addToQueue(conn, plate, driverName, vehicleType, slotType);

                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "No slots available. Added to waiting queue.");
                response.put("slotId", 0);
                JsonUtil.sendSuccess(resp, response);
            }

        } catch (Exception e) {
            JsonUtil.sendError(resp, "Parking failed: " + e.getMessage());
        }
    }

    private int getFloorForSlot(Connection conn, int slotId) throws SQLException {
        String sql = "SELECT floor_number FROM parking_slots WHERE slot_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, slotId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return rs.getInt("floor_number");
            return -1;
        }
    }
}