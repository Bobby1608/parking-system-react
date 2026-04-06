package com.parking.servlet;

import java.io.IOException;
import java.io.PrintWriter;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import com.google.gson.Gson;
import com.parking.util.DBConnection;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class WaitingQueueServlet extends HttpServlet {
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            String sql = "SELECT queue_id, plate_number, driver_name, vehicle_type, slot_type, queued_at FROM waiting_queue WHERE is_served = FALSE ORDER BY queued_at ASC";
            List<Map<String, Object>> queueList = new ArrayList<>();
            try (Statement stmt = conn.createStatement(); ResultSet rs = stmt.executeQuery(sql)) {
                while (rs.next()) {
                    Map<String, Object> entry = new HashMap<>();
                    entry.put("queueId", rs.getInt("queue_id"));
                    entry.put("plate", rs.getString("plate_number"));
                    entry.put("driverName", rs.getString("driver_name"));
                    entry.put("vehicleType", rs.getString("vehicle_type"));
                    entry.put("slotType", rs.getString("slot_type"));
                    entry.put("queuedAt", rs.getTimestamp("queued_at").toString());
                    queueList.add(entry);
                }
            }
            Map<String, Object> response = new HashMap<>();
            response.put("queue", queueList);
            PrintWriter out = resp.getWriter();
            out.print(gson.toJson(response));
            out.flush();
        } catch (Exception e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            PrintWriter out = resp.getWriter();
            out.print("{\"error\":\"" + e.getMessage() + "\"}");
            out.flush();
        }
    }
}