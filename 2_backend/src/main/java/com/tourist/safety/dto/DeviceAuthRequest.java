package com.tourist.safety.dto;

public class DeviceAuthRequest {
    private String devicePlatform;
    private String deviceName;
    private Boolean biometricAuth;

    public DeviceAuthRequest() {}

    public String getDevicePlatform() { return devicePlatform; }
    public void setDevicePlatform(String devicePlatform) { this.devicePlatform = devicePlatform; }

    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }

    public Boolean getBiometricAuth() { return biometricAuth; }
    public void setBiometricAuth(Boolean biometricAuth) { this.biometricAuth = biometricAuth; }
}
