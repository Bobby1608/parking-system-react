package com.parking.servlet;

import com.parking.dao.SlotDAO;
import com.parking.dao.WaitingQueueDAO;
import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class StatusServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            SlotDAO slotDAO = new SlotDAO();
            WaitingQueueDAO queueDAO = new WaitingQueueDAO();
            
            List<Object> slots = slotDAO.getAllSlotsStatus(conn);
            Map<String, Integer> queues = queueDAO.getQueueCounts(conn);
            
            Map<String, Object> response = new HashMap<>();
            response.put("slots", slots);
            response.put("queues", queues);
            
            JsonUtil.sendSuccess(resp, response);
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Error fetching status: " + e.getMessage());
        }
    }
}