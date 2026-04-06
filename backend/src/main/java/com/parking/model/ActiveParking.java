package com.parking.model;

import java.time.LocalDateTime;

public class ActiveParking {
    private int parkingId;
    private int slotId;
    private String plateNumber;
    private String vehicleType;
    private String driverName;
    private String userType;
    private LocalDateTime entryTime;
    private LocalDateTime prepaidExitTime;
    private boolean isValidated;
    private boolean isValet;
    
    // getters and setters
    public int getParkingId() { return parkingId; }
    public void setParkingId(int parkingId) { this.parkingId = parkingId; }
    public int getSlotId() { return slotId; }
    public void setSlotId(int slotId) { this.slotId = slotId; }
    public String getPlateNumber() { return plateNumber; }
    public void setPlateNumber(String plateNumber) { this.plateNumber = plateNumber; }
    public String getVehicleType() { return vehicleType; }
    public void setVehicleType(String vehicleType) { this.vehicleType = vehicleType; }
    public String getDriverName() { return driverName; }
    public void setDriverName(String driverName) { this.driverName = driverName; }
    public String getUserType() { return userType; }
    public void setUserType(String userType) { this.userType = userType; }
    public LocalDateTime getEntryTime() { return entryTime; }
    public void setEntryTime(LocalDateTime entryTime) { this.entryTime = entryTime; }
    public LocalDateTime getPrepaidExitTime() { return prepaidExitTime; }
    public void setPrepaidExitTime(LocalDateTime prepaidExitTime) { this.prepaidExitTime = prepaidExitTime; }
    public boolean getIsValidated() { return isValidated; }
    public void setIsValidated(boolean isValidated) { this.isValidated = isValidated; }
    public boolean getIsValet() { return isValet; }
    public void setIsValet(boolean isValet) { this.isValet = isValet; }
}