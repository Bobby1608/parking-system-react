package com.parking.servlet;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.parking.dao.UserDAO;
import com.parking.util.DBConnection;
import com.parking.util.JsonUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.util.regex.Pattern;

public class RegisterUserServlet extends HttpServlet {
    private final Gson gson = new Gson();
    private static final Pattern PLATE_PATTERN = Pattern.compile("^[A-Z]{2}\\d{2}[A-Z]{2}\\d{4}$");

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        BufferedReader reader = req.getReader();
        JsonObject requestBody = gson.fromJson(reader, JsonObject.class);

        String plate = requestBody.has("plate") ? requestBody.get("plate").getAsString() : null;
        String name = requestBody.has("name") ? requestBody.get("name").getAsString() : null;
        String userType = requestBody.has("userType") ? requestBody.get("userType").getAsString() : "GUEST";
        String billingId = requestBody.has("billingId") ? requestBody.get("billingId").getAsString() : null;

        // Validation
        if (plate == null || plate.trim().isEmpty()) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Plate number is required");
            return;
        }
        plate = plate.trim().toUpperCase();
        if (!PLATE_PATTERN.matcher(plate).matches()) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Invalid plate format. Use pattern: MH01AA1234");
            return;
        }
        if (name == null || name.trim().length() < 2) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Name must be at least 2 characters");
            return;
        }
        if ((userType.equals("RESIDENT") || userType.equals("HOTEL")) && (billingId == null || billingId.trim().isEmpty())) {
            resp.setStatus(400);
            JsonUtil.sendError(resp, "Billing ID is required for RESIDENT or HOTEL users");
            return;
        }

        try (Connection conn = DBConnection.getInstance().getConnection()) {
            UserDAO userDAO = new UserDAO();
            boolean registered = userDAO.registerUser(conn, plate, name, userType, billingId);
            JsonObject response = new JsonObject();
            response.addProperty("success", registered);
            response.addProperty("message", registered ? "User registered successfully" : "User already exists");
            JsonUtil.sendSuccess(resp, response);
        } catch (Exception e) {
            JsonUtil.sendError(resp, "Registration failed: " + e.getMessage());
        }
    }
}