package com.parking.servlet;

import com.parking.dao.SlotDAO;
import com.parking.model.ActiveParking;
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

public class SlotDetailsServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String idParam = req.getParameter("id");
        if (idParam == null) {
            JsonUtil.sendError(resp, "Missing slot id");
            return;
        }
        
        int slotId;
        try {
            slotId = Integer.parseInt(idParam);
        } catch (NumberFormatException e) {
            JsonUtil.sendError(resp, "Invalid slot id");
            return;
        }
        
        try (Connection conn = DBConnection.getInstance().getConnection()) {
            SlotDAO slotDAO = new SlotDAO();
            ActiveParking active = slotDAO.getSlotDetails(conn, slotId);
            if (active != null) {
                Map<String, Object> response = new HashMap<>();
                response.put("plate", active.getPlateNumber());
                response.put("driverName", active.getDriverName());
                response.put("entryTime", active.getEntryTime().toString());
                response.put("vehicleType", active.getVehicleType());
                response.put("isValet", active.getIsValet());
                response.put("isValidated", active.getIsValidated());
                JsonUtil.sendSuccess(resp, response);
            } else {
                JsonUtil.sendError(resp, "Slot is empty or not found");
            }
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Failed to get slot details: " + e.getMessage());
        }
    }
}