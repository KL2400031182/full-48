package com.tourist.safety.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "feedbacks")
public class FeedbackEntity {

    @Id
    private String id;

    @Column(name = "city_id", nullable = false)
    private String cityId;

    @Column(name = "city_name", nullable = false)
    private String cityName;

    @Column(name = "place_or_service_name", nullable = false)
    private String placeOrServiceName;

    @Column(nullable = false)
    private String category;

    @Column(name = "experience_type", nullable = false)
    private String experienceType;

    @Column(name = "star_rating", nullable = false)
    private Integer starRating = 5;

    @Column(name = "safety_rating", nullable = false)
    private Integer safetyRating = 5;

    @Column(nullable = false)
    private String currency = "EUR (€)";

    @Column(name = "genuine_fair_price", nullable = false)
    private Double genuineFairPrice = 0.0;

    @Column(name = "actual_price_charged", nullable = false)
    private Double actualPriceCharged = 0.0;

    @Column(name = "overpaid_amount", nullable = false)
    private Double overpaidAmount = 0.0;

    @Column(name = "overcharge_percentage", nullable = false)
    private Double overchargePercentage = 0.0;

    @Column(name = "is_ripoff", nullable = false)
    private Boolean isRipoff = false;

    @Column(name = "user_name", nullable = false)
    private String userName;

    @Column(name = "user_country")
    private String userCountry;

    @Column(name = "incident_time_window", nullable = false)
    private String incidentTimeWindow;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String comment;

    @Column(name = "advice_to_tourists", columnDefinition = "TEXT", nullable = false)
    private String adviceToTourists;

    private Double lat;
    private Double lng;

    @Column(name = "location_address")
    private String locationAddress;

    @Column(name = "created_at", nullable = false)
    private String createdAt;

    private Integer upvotes = 0;

    @Column(name = "verified_tourist", nullable = false)
    private Boolean verifiedTourist = true;

    public FeedbackEntity() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCityId() { return cityId; }
    public void setCityId(String cityId) { this.cityId = cityId; }

    public String getCityName() { return cityName; }
    public void setCityName(String cityName) { this.cityName = cityName; }

    public String getPlaceOrServiceName() { return placeOrServiceName; }
    public void setPlaceOrServiceName(String placeOrServiceName) { this.placeOrServiceName = placeOrServiceName; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getExperienceType() { return experienceType; }
    public void setExperienceType(String experienceType) { this.experienceType = experienceType; }

    public Integer getStarRating() { return starRating; }
    public void setStarRating(Integer starRating) { this.starRating = starRating; }

    public Integer getSafetyRating() { return safetyRating; }
    public void setSafetyRating(Integer safetyRating) { this.safetyRating = safetyRating; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public Double getGenuineFairPrice() { return genuineFairPrice; }
    public void setGenuineFairPrice(Double genuineFairPrice) { this.genuineFairPrice = genuineFairPrice; }

    public Double getActualPriceCharged() { return actualPriceCharged; }
    public void setActualPriceCharged(Double actualPriceCharged) { this.actualPriceCharged = actualPriceCharged; }

    public Double getOverpaidAmount() { return overpaidAmount; }
    public void setOverpaidAmount(Double overpaidAmount) { this.overpaidAmount = overpaidAmount; }

    public Double getOverchargePercentage() { return overchargePercentage; }
    public void setOverchargePercentage(Double overchargePercentage) { this.overchargePercentage = overchargePercentage; }

    public Boolean getIsRipoff() { return isRipoff; }
    public void setIsRipoff(Boolean isRipoff) { this.isRipoff = isRipoff; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public String getUserCountry() { return userCountry; }
    public void setUserCountry(String userCountry) { this.userCountry = userCountry; }

    public String getIncidentTimeWindow() { return incidentTimeWindow; }
    public void setIncidentTimeWindow(String incidentTimeWindow) { this.incidentTimeWindow = incidentTimeWindow; }

    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }

    public String getAdviceToTourists() { return adviceToTourists; }
    public void setAdviceToTourists(String adviceToTourists) { this.adviceToTourists = adviceToTourists; }

    public Double getLat() { return lat; }
    public void setLat(Double lat) { this.lat = lat; }

    public Double getLng() { return lng; }
    public void setLng(Double lng) { this.lng = lng; }

    public String getLocationAddress() { return locationAddress; }
    public void setLocationAddress(String locationAddress) { this.locationAddress = locationAddress; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }

    public Integer getUpvotes() { return upvotes; }
    public void setUpvotes(Integer upvotes) { this.upvotes = upvotes; }

    public Boolean getVerifiedTourist() { return verifiedTourist; }
    public void setVerifiedTourist(Boolean verifiedTourist) { this.verifiedTourist = verifiedTourist; }
}
