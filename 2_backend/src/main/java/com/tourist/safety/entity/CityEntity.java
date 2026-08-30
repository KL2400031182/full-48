package com.tourist.safety.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cities")
public class CityEntity {

    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String country;

    @Column(nullable = false)
    private String flag;

    @Column(name = "center_lat", nullable = false)
    private Double centerLat;

    @Column(name = "center_lng", nullable = false)
    private Double centerLng;

    private Integer zoom = 14;

    @Column(name = "local_language", nullable = false)
    private String localLanguage;

    @Column(name = "local_language_code", nullable = false)
    private String localLanguageCode;

    @Column(nullable = false)
    private String currency;

    @Column(name = "police_phone", nullable = false)
    private String policePhone;

    @Column(name = "tourist_police_phone")
    private String touristPolicePhone;

    @Column(name = "ambulance_phone", nullable = false)
    private String ambulancePhone;

    @Column(name = "general_emergency_phone", nullable = false)
    private String generalEmergencyPhone;

    @Column(name = "default_origin_name", nullable = false)
    private String defaultOriginName;

    @Column(name = "default_origin_lat", nullable = false)
    private Double defaultOriginLat;

    @Column(name = "default_origin_lng", nullable = false)
    private Double defaultOriginLng;

    @Column(name = "default_destination_name", nullable = false)
    private String defaultDestinationName;

    @Column(name = "default_destination_lat", nullable = false)
    private Double defaultDestinationLat;

    @Column(name = "default_destination_lng", nullable = false)
    private Double defaultDestinationLng;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String description;

    @Column(name = "overall_safety_score")
    private Integer overallSafetyScore = 80;

    @OneToMany(mappedBy = "city", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<RiskZoneEntity> riskZones = new ArrayList<>();

    @OneToMany(mappedBy = "city", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<ScamAlertEntity> scamAlerts = new ArrayList<>();

    @OneToMany(mappedBy = "city", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<EmergencyServiceEntity> emergencyServices = new ArrayList<>();

    public CityEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getFlag() { return flag; }
    public void setFlag(String flag) { this.flag = flag; }

    public Double getCenterLat() { return centerLat; }
    public void setCenterLat(Double centerLat) { this.centerLat = centerLat; }

    public Double getCenterLng() { return centerLng; }
    public void setCenterLng(Double centerLng) { this.centerLng = centerLng; }

    public Integer getZoom() { return zoom; }
    public void setZoom(Integer zoom) { this.zoom = zoom; }

    public String getLocalLanguage() { return localLanguage; }
    public void setLocalLanguage(String localLanguage) { this.localLanguage = localLanguage; }

    public String getLocalLanguageCode() { return localLanguageCode; }
    public void setLocalLanguageCode(String localLanguageCode) { this.localLanguageCode = localLanguageCode; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getPolicePhone() { return policePhone; }
    public void setPolicePhone(String policePhone) { this.policePhone = policePhone; }

    public String getTouristPolicePhone() { return touristPolicePhone; }
    public void setTouristPolicePhone(String touristPolicePhone) { this.touristPolicePhone = touristPolicePhone; }

    public String getAmbulancePhone() { return ambulancePhone; }
    public void setAmbulancePhone(String ambulancePhone) { this.ambulancePhone = ambulancePhone; }

    public String getGeneralEmergencyPhone() { return generalEmergencyPhone; }
    public void setGeneralEmergencyPhone(String generalEmergencyPhone) { this.generalEmergencyPhone = generalEmergencyPhone; }

    public String getDefaultOriginName() { return defaultOriginName; }
    public void setDefaultOriginName(String defaultOriginName) { this.defaultOriginName = defaultOriginName; }

    public Double getDefaultOriginLat() { return defaultOriginLat; }
    public void setDefaultOriginLat(Double defaultOriginLat) { this.defaultOriginLat = defaultOriginLat; }

    public Double getDefaultOriginLng() { return defaultOriginLng; }
    public void setDefaultOriginLng(Double defaultOriginLng) { this.defaultOriginLng = defaultOriginLng; }

    public String getDefaultDestinationName() { return defaultDestinationName; }
    public void setDefaultDestinationName(String defaultDestinationName) { this.defaultDestinationName = defaultDestinationName; }

    public Double getDefaultDestinationLat() { return defaultDestinationLat; }
    public void setDefaultDestinationLat(Double defaultDestinationLat) { this.defaultDestinationLat = defaultDestinationLat; }

    public Double getDefaultDestinationLng() { return defaultDestinationLng; }
    public void setDefaultDestinationLng(Double defaultDestinationLng) { this.defaultDestinationLng = defaultDestinationLng; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getOverallSafetyScore() { return overallSafetyScore; }
    public void setOverallSafetyScore(Integer overallSafetyScore) { this.overallSafetyScore = overallSafetyScore; }

    public List<RiskZoneEntity> getRiskZones() { return riskZones; }
    public void setRiskZones(List<RiskZoneEntity> riskZones) { this.riskZones = riskZones; }

    public List<ScamAlertEntity> getScamAlerts() { return scamAlerts; }
    public void setScamAlerts(List<ScamAlertEntity> scamAlerts) { this.scamAlerts = scamAlerts; }

    public List<EmergencyServiceEntity> getEmergencyServices() { return emergencyServices; }
    public void setEmergencyServices(List<EmergencyServiceEntity> emergencyServices) { this.emergencyServices = emergencyServices; }
}
