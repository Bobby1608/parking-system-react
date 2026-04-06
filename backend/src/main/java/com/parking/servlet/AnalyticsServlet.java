package com.parking.servlet;

import com.parking.dao.AnalyticsDAO;
import com.parking.dao.TransactionDAO;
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

public class AnalyticsServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            AnalyticsDAO analyticsDAO = new AnalyticsDAO();
            TransactionDAO transactionDAO = new TransactionDAO();
            
            Map<String, Object> response = new HashMap<>();
            response.put("peakHours", analyticsDAO.getPeakHours(conn));
            response.put("occupancy", analyticsDAO.getOccupancyByUserType(conn));
            response.put("totalRevenue", transactionDAO.getTotalRevenue(conn));
            response.put("revenueByDay", transactionDAO.getRevenueByDay(conn, 7));
            
            JsonUtil.sendSuccess(resp, response);
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Analytics error: " + e.getMessage());
        }
    }
}