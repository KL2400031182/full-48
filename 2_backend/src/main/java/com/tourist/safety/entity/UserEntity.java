package com.tourist.safety.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class UserEntity {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(columnDefinition = "TEXT")
    private String avatar;

    @Column(name = "home_country", nullable = false)
    private String homeCountry;

    @Column(name = "passport_country")
    private String passportCountry;

    @Column(name = "emergency_contact_name")
    private String emergencyContactName;

    @Column(name = "emergency_contact_phone")
    private String emergencyContactPhone;

    @Column(name = "device_platform", nullable = false)
    private String devicePlatform = "ios";

    @Column(name = "device_name", nullable = false)
    private String deviceName = "iPhone";

    @Column(name = "trusted_status", nullable = false)
    private String trustedStatus = "verified_traveler";

    @Column(name = "joined_date", nullable = false)
    private String joinedDate;

    @Column(name = "saved_safe_pins_count")
    private Integer savedSafePinsCount = 0;

    @Column(name = "offline_pack_downloaded")
    private Boolean offlinePackDownloaded = false;

    @Column(name = "biometric_enabled")
    private Boolean biometricEnabled = false;

    public UserEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }

    public String getHomeCountry() { return homeCountry; }
    public void setHomeCountry(String homeCountry) { this.homeCountry = homeCountry; }

    public String getPassportCountry() { return passportCountry; }
    public void setPassportCountry(String passportCountry) { this.passportCountry = passportCountry; }

    public String getEmergencyContactName() { return emergencyContactName; }
    public void setEmergencyContactName(String emergencyContactName) { this.emergencyContactName = emergencyContactName; }

    public String getEmergencyContactPhone() { return emergencyContactPhone; }
    public void setEmergencyContactPhone(String emergencyContactPhone) { this.emergencyContactPhone = emergencyContactPhone; }

    public String getDevicePlatform() { return devicePlatform; }
    public void setDevicePlatform(String devicePlatform) { this.devicePlatform = devicePlatform; }

    public String getDeviceName() { return deviceName; }
    public void setDeviceName(String deviceName) { this.deviceName = deviceName; }

    public String getTrustedStatus() { return trustedStatus; }
    public void setTrustedStatus(String trustedStatus) { this.trustedStatus = trustedStatus; }

    public String getJoinedDate() { return joinedDate; }
    public void setJoinedDate(String joinedDate) { this.joinedDate = joinedDate; }

    public Integer getSavedSafePinsCount() { return savedSafePinsCount; }
    public void setSavedSafePinsCount(Integer savedSafePinsCount) { this.savedSafePinsCount = savedSafePinsCount; }

    public Boolean getOfflinePackDownloaded() { return offlinePackDownloaded; }
    public void setOfflinePackDownloaded(Boolean offlinePackDownloaded) { this.offlinePackDownloaded = offlinePackDownloaded; }

    public Boolean getBiometricEnabled() { return biometricEnabled; }
    public void setBiometricEnabled(Boolean biometricEnabled) { this.biometricEnabled = biometricEnabled; }
}
