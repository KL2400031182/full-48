package com.tourist.safety.dto;

public class FeedbackRequest {
    private String cityId;
    private String cityName;
    private String placeOrServiceName;
    private String category;
    private String experienceType;
    private Integer starRating;
    private Integer safetyRating;
    private String currency;
    private Double genuineFairPrice;
    private Double actualPriceCharged;
    private String userName;
    private String userCountry;
    private String incidentTimeWindow;
    private String comment;
    private String adviceToTourists;
    private Double lat;
    private Double lng;
    private String locationAddress;

    public FeedbackRequest() {}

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
}
