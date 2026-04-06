package com.parking.servlet;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class IndexServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getServletPath();
        
        // 1. Let other API routes fail gracefully if not found
        if (path.startsWith("/api/")) {
            resp.sendError(HttpServletResponse.SC_NOT_FOUND);
            return;
        }
        
        // 2. CRITICAL FIX: Let Tomcat serve the static JS/CSS files normally!
        if (path.startsWith("/static/") || path.contains(".")) {
            req.getServletContext().getNamedDispatcher("default").forward(req, resp);
            return;
        }
        
        // 3. For all React Router navigation, serve index.html
        Path indexPath = Paths.get(getServletContext().getRealPath("/"), "index.html");
        if (Files.exists(indexPath)) {
            resp.setContentType("text/html");
            Files.copy(indexPath, resp.getOutputStream());
        } else {
            resp.sendError(HttpServletResponse.SC_NOT_FOUND);
        }
    }
}