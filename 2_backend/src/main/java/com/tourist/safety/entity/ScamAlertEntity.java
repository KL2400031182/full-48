package com.tourist.safety.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "scam_alerts")
public class ScamAlertEntity {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "city_id", nullable = false)
    @JsonIgnore
    private CityEntity city;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String category;

    @Column(name = "risk_level", nullable = false)
    private String riskLevel;

    @Column(name = "location_name", nullable = false)
    private String locationName;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String summary;

    @Column(name = "modus_operandi", columnDefinition = "TEXT", nullable = false)
    private String modusOperandi;

    @Column(name = "red_flags_json", columnDefinition = "TEXT")
    private String redFlagsJson;

    @Column(name = "what_to_do", columnDefinition = "TEXT", nullable = false)
    private String whatToDo;

    @Column(name = "phrases_to_use", columnDefinition = "TEXT")
    private String phrasesToUse;

    @Column(name = "reported_recently", nullable = false)
    private String reportedRecently;

    private Double lat;
    private Double lng;

    public ScamAlertEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public CityEntity getCity() { return city; }
    public void setCity(CityEntity city) { this.city = city; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public String getLocationName() { return locationName; }
    public void setLocationName(String locationName) { this.locationName = locationName; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getModusOperandi() { return modusOperandi; }
    public void setModusOperandi(String modusOperandi) { this.modusOperandi = modusOperandi; }

    public String getRedFlagsJson() { return redFlagsJson; }
    public void setRedFlagsJson(String redFlagsJson) { this.redFlagsJson = redFlagsJson; }

    public String getWhatToDo() { return whatToDo; }
    public void setWhatToDo(String whatToDo) { this.whatToDo = whatToDo; }

    public String getPhrasesToUse() { return phrasesToUse; }
    public void setPhrasesToUse(String phrasesToUse) { this.phrasesToUse = phrasesToUse; }

    public String getReportedRecently() { return reportedRecently; }
    public void setReportedRecently(String reportedRecently) { this.reportedRecently = reportedRecently; }

    public Double getLat() { return lat; }
    public void setLat(Double lat) { this.lat = lat; }

    public Double getLng() { return lng; }
    public void setLng(Double lng) { this.lng = lng; }
}
