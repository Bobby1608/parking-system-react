package com.parking.model;

import java.time.LocalDateTime;

public class WaitingQueueEntry {
    private int queueId;
    private String plateNumber;
    private String driverName;
    private String vehicleType;
    private String slotType;
    private LocalDateTime queuedAt;
    private boolean isServed;
    
    // getters and setters
    public int getQueueId() { return queueId; }
    public void setQueueId(int queueId) { this.queueId = queueId; }
    public String getPlateNumber() { return plateNumber; }
    public void setPlateNumber(String plateNumber) { this.plateNumber = plateNumber; }
    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getSlotType() { return slotType; }
    public void setSlotType(String slotType) { this.slotType = slotType; }
    public LocalDateTime getQueuedAt() { return queuedAt; }
    public void setQueuedAt(LocalDateTime queuedAt) { this.queuedAt = queuedAt; }
    public boolean isServed() { return isServed; }
    public void setServed(boolean served) { isServed = served; }
}